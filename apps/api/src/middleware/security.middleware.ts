import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';
import { ApiError } from './error-handler.js';

/**
 * Correlation ID + Server-Timing + Structured JSON Access Logger
 */
export function requestObservability(req: Request, res: Response, next: NextFunction): void {
  const incomingId = req.headers['x-request-id'];
  const requestId =
    typeof incomingId === 'string' && /^[a-zA-Z0-9_-]{6,64}$/.test(incomingId)
      ? incomingId
      : crypto.randomUUID();

  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  const startedNs = process.hrtime.bigint();

  // Inject Server-Timing and X-Response-Time right before headers flush
  const origWriteHead = res.writeHead.bind(res);
  res.writeHead = ((...args: Parameters<typeof origWriteHead>) => {
    const elapsedMs = Number(process.hrtime.bigint() - startedNs) / 1_000_000;
    if (!res.headersSent) {
      res.setHeader('X-Response-Time', `${elapsedMs.toFixed(2)}ms`);
      res.setHeader('Server-Timing', `app;dur=${elapsedMs.toFixed(2)}`);
    }
    return origWriteHead(...args);
  }) as typeof res.writeHead;

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startedNs) / 1_000_000;
    if (env.nodeEnv === 'test') return;
    console.log(
      JSON.stringify({
        ts: new Date().toISOString(),
        level: res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info',
        requestId,
        method: req.method,
        path: req.originalUrl,
        status: res.statusCode,
        durationMs: Number(durationMs.toFixed(2)),
        actor: req.auth?.user.email ?? 'anonymous',
      }),
    );
  });

  next();
}

/** Strict brute-force rate limit for login/register endpoints */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.nodeEnv === 'test' ? 500 : 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please wait 15 minutes and try again.' },
});

/** Anti-spam rate limit for public marketing audit lead form */
export const publicLeadRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.nodeEnv === 'test' ? 200 : 15,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many audit requests submitted from this IP. Please try again later.' },
});

/** General API flood protection */
export const generalApiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: env.nodeEnv === 'test' ? 5000 : 400,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'API rate limit exceeded. Please slow down briefly.' },
});

/**
 * Magic-Byte Binary File Validator
 * --------------------------------
 * Prevents file-extension spoofing (e.g., renaming an executable or HTML payload
 * to `.xlsx` or `.pdf`) before touching SheetJS or Gemini multimodal extraction.
 */
export function validateUploadedFileMagicBytes(buffer: Buffer, fileName: string): void {
  if (!buffer || buffer.length === 0) {
    throw new ApiError(400, 'Uploaded file is empty.');
  }

  const ext = fileName.toLowerCase().split('.').pop() ?? '';

  // Reject executable signatures outright (PE/MZ, ELF, Mach-O)
  if (
    (buffer[0] === 0x4d && buffer[1] === 0x5a) || // MZ (Windows EXE/DLL)
    (buffer[0] === 0x7f && buffer[1] === 0x45 && buffer[2] === 0x4c && buffer[3] === 0x46) || // ELF
    (buffer[0] === 0xcf && buffer[1] === 0xfa && buffer[2] === 0xed && buffer[3] === 0xfe) // Mach-O
  ) {
    throw new ApiError(415, 'Executable binaries are strictly blocked for security.');
  }

  if (ext === 'xlsx') {
    const isZip = buffer[0] === 0x50 && buffer[1] === 0x4b && (buffer[2] === 0x03 || buffer[2] === 0x05);
    if (!isZip) {
      throw new ApiError(415, 'Invalid .xlsx file signature (expected OOXML ZIP header).');
    }
    return;
  }

  if (ext === 'xls') {
    const isOle2 =
      buffer[0] === 0xd0 && buffer[1] === 0xcf && buffer[2] === 0x11 && buffer[3] === 0xe0;
    if (!isOle2) {
      throw new ApiError(415, 'Invalid .xls file signature (expected OLE2 spreadsheet header).');
    }
    return;
  }

  if (ext === 'pdf') {
    const header = buffer.subarray(0, 5).toString('ascii');
    if (header !== '%PDF-') {
      throw new ApiError(415, 'Invalid .pdf file signature (missing %PDF- header).');
    }
    return;
  }

  if (ext === 'png') {
    const isPng =
      buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
    if (!isPng) {
      throw new ApiError(415, 'Invalid .png image signature.');
    }
    return;
  }

  if (ext === 'jpg' || ext === 'jpeg') {
    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    if (!isJpeg) {
      throw new ApiError(415, 'Invalid .jpg/.jpeg image signature.');
    }
    return;
  }

  if (ext === 'webp') {
    const isWebp =
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP';
    if (!isWebp) {
      throw new ApiError(415, 'Invalid .webp image signature.');
    }
    return;
  }

  if (ext === 'csv') {
    // Reject binary null bytes inside CSV uploads
    const sample = buffer.subarray(0, Math.min(buffer.length, 4096));
    if (sample.includes(0x00)) {
      throw new ApiError(415, 'Invalid .csv file: binary data detected.');
    }
    return;
  }

  throw new ApiError(
    415,
    `Unsupported file extension ".${ext}". Allowed: .xlsx, .xls, .csv, .pdf, .png, .jpg, .webp.`,
  );
}
