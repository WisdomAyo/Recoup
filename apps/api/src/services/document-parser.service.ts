import { GoogleGenAI } from '@google/genai';
import { parseNairaString, type IndustryPackId } from '@recoupos/core';
import * as XLSX from 'xlsx';
import { env } from '../config/env.js';
import { ApiError } from '../middleware/error-handler.js';

export interface ParsedAuditRow {
  ref: string;
  subject: string;
  description: string;
  expectedNaira: number;
  paidNaira: number;
  reason: string;
  bankVerified: boolean;
  authCode?: string;
}

export interface DocumentExtractionResult {
  fileName: string;
  fileType: 'xlsx' | 'csv' | 'pdf' | 'image';
  extractor: 'sheetjs-deterministic' | 'gemini-4-hydrogen-multimodal';
  detectedColumns?: string[];
  rows: ParsedAuditRow[];
}

function normalizeHeaderKey(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

function pickColumn(record: Record<string, unknown>, candidates: readonly string[]): string {
  for (const [k, v] of Object.entries(record)) {
    const norm = normalizeHeaderKey(k);
    if (candidates.some((c) => norm === c || norm.includes(c))) {
      return v == null ? '' : String(v).trim();
    }
  }
  return '';
}

function parseNairaNumber(raw: string): number {
  if (!raw) return 0;
  const kobo = parseNairaString(raw);
  if (kobo !== null) return kobo / 100;
  const numeric = Number(raw.replace(/[^0-9.-]/g, ''));
  return Number.isFinite(numeric) ? numeric : 0;
}

/**
 * Deterministic Excel (.xlsx / .xls) & CSV Workbook Parser
 * Auto-detects messy Nigerian hospital, wholesale, logistics, estate, and MFB column names.
 */
export function parseSpreadsheetBuffer(
  buffer: Buffer,
  fileName: string,
): DocumentExtractionResult {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new ApiError(400, 'Uploaded spreadsheet has no sheets.');
  }

  const sheet = workbook.Sheets[firstSheetName];
  const rawRecords = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: '',
    raw: false,
  });

  if (rawRecords.length === 0) {
    throw new ApiError(400, 'No data rows found in the uploaded spreadsheet.');
  }

  const detectedColumns = Object.keys(rawRecords[0] ?? {});
  const rows: ParsedAuditRow[] = [];

  rawRecords.forEach((rec, idx) => {
    const ref =
      pickColumn(rec, [
        'ref',
        'enrollee',
        'hmo_id',
        'invoice',
        'container',
        'waybill',
        'unit',
        'flat',
        'loan',
        'claim_id',
        'id',
      ]) || `ROW-${idx + 1}`;

    const subject =
      pickColumn(rec, [
        'subject',
        'patient',
        'customer',
        'client',
        'retailer',
        'resident',
        'borrower',
        'beneficiary',
        'driver',
        'name',
      ]) || 'Unnamed Subject';

    const description =
      pickColumn(rec, [
        'description',
        'service',
        'procedure',
        'drug',
        'item',
        'product',
        'goods',
        'narration',
        'line',
        'levy',
      ]) || 'Imported Line Item';

    const expectedRaw = pickColumn(rec, [
      'expected_naira',
      'expected',
      'billed',
      'invoice_amount',
      'claim_amount',
      'total_billed',
      'amount_due',
      'amount',
      'price',
    ]);
    const paidRaw = pickColumn(rec, [
      'paid_naira',
      'paid',
      'approved',
      'settled',
      'remitted',
      'received',
      'payment',
    ]);
    const reason = pickColumn(rec, [
      'reason',
      'remark',
      'denial',
      'query',
      'note',
      'comment',
      'status_note',
    ]);
    const authCode =
      pickColumn(rec, ['pa_code', 'auth_code', 'pre_auth', 'eir', 'tdo', 'mandate']) || undefined;
    const verifiedRaw = pickColumn(rec, ['bank_verified', 'verified', 'bank_confirmed']);
    const bankVerified = verifiedRaw ? !/^(false|no|0|unverified)$/i.test(verifiedRaw) : true;

    const expectedNaira = parseNairaNumber(expectedRaw);
    const paidNaira = parseNairaNumber(paidRaw);

    if (expectedNaira > 0 || paidNaira > 0) {
      rows.push({
        ref,
        subject,
        description,
        expectedNaira,
        paidNaira,
        reason,
        bankVerified,
        authCode,
      });
    }
  });

  if (rows.length === 0) {
    throw new ApiError(
      400,
      `Could not detect monetary columns in "${fileName}". Expected columns like Ref, Subject/Patient, Description, Expected/Billed, Paid/Settled.`,
    );
  }

  return {
    fileName,
    fileType: /\.csv$/i.test(fileName) ? 'csv' : 'xlsx',
    extractor: 'sheetjs-deterministic',
    detectedColumns,
    rows,
  };
}

/**
 * Gemini 4 Hydrogen Multimodal PDF / Scanned Remittance Extractor (NDPA ZDR: store = false)
 * Strictly extracts raw tabular lines — deterministic integer-kobo code handles all math afterward.
 */
export async function extractRowsFromPdfOrImage(
  buffer: Buffer,
  fileName: string,
  mimeType: string,
  packId: IndustryPackId,
): Promise<DocumentExtractionResult> {
  if (!env.geminiApiKey) {
    throw new ApiError(
      400,
      'GEMINI_API_KEY is not configured in .env — upload a .xlsx or .csv file, or add GEMINI_API_KEY to enable multimodal PDF/image extraction.',
    );
  }

  const isPdf = mimeType === 'application/pdf' || /\.pdf$/i.test(fileName);
  const base64Data = buffer.toString('base64');

  const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });
  const mediaBlock = isPdf
    ? {
        type: 'document' as const,
        mime_type: 'application/pdf' as const,
        data: base64Data,
      }
    : {
        type: 'image' as const,
        mime_type: (mimeType || 'image/png') as 'image/png' | 'image/jpeg' | 'image/webp',
        data: base64Data,
      };

  const interaction = await ai.interactions.create({
    model: 'gemini-4-hydrogen',
    store: false, // NDPA 2023 Zero-Data-Retention
    input: [
      mediaBlock,
      {
        type: 'text',
        text: `You are RecoupOS's Nigerian financial document extractor for industry pack "${packId}".
Extract every individual line item (patient claim, wholesale invoice, container deposit, estate levy, or loan installment) from this uploaded document.
Rules:
- Extract raw amounts in Naira (numeric, e.g. 450000 for ₦450,000). Do NOT sum totals or compute variances.
- Preserve Enrollee IDs, Invoice numbers, Container numbers, PA codes, and denial/short-pay remarks verbatim.
- If a line is an unverified WhatsApp screenshot claim with no bank confirmation, set bankVerified to false; otherwise true.`,
      },
    ],
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          rows: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                ref: { type: 'string' },
                subject: { type: 'string' },
                description: { type: 'string' },
                expectedNaira: { type: 'number' },
                paidNaira: { type: 'number' },
                reason: { type: 'string' },
                bankVerified: { type: 'boolean' },
                authCode: { type: 'string' },
              },
              required: ['ref', 'subject', 'description', 'expectedNaira', 'paidNaira'],
            },
          },
        },
        required: ['rows'],
      },
    },
  });

  const rawJson = interaction.output_text;
  if (!rawJson) {
    throw new ApiError(422, 'Gemini could not extract structured rows from this document.');
  }

  const parsed = JSON.parse(rawJson) as { rows?: Partial<ParsedAuditRow>[] };
  const rows: ParsedAuditRow[] = (parsed.rows ?? [])
    .filter((r) => Number(r.expectedNaira ?? 0) > 0 || Number(r.paidNaira ?? 0) > 0)
    .map((r, i) => ({
      ref: String(r.ref || `PDF-${i + 1}`).trim(),
      subject: String(r.subject || 'Extracted Record').trim(),
      description: String(r.description || 'Extracted Line Item').trim(),
      expectedNaira: Number(r.expectedNaira ?? 0),
      paidNaira: Number(r.paidNaira ?? 0),
      reason: String(r.reason ?? '').trim(),
      bankVerified: r.bankVerified !== false,
      authCode: r.authCode ? String(r.authCode).trim() : undefined,
    }));

  if (rows.length === 0) {
    throw new ApiError(422, 'No financial line items were detected in the uploaded PDF/image.');
  }

  return {
    fileName,
    fileType: isPdf ? 'pdf' : 'image',
    extractor: 'gemini-4-hydrogen-multimodal',
    rows,
  };
}

/**
 * Generates a realistic Nigerian .xlsx sample workbook for any of the 5 packs
 * so founders/clients can test real Excel drag-and-drop reconciliation immediately.
 */
export function buildSampleWorkbookBuffer(packId: IndustryPackId): Buffer {
  const sampleMap: Record<IndustryPackId, Record<string, string | number | boolean>[]> = {
    healthcare_hmo: [
      {
        'Enrollee ID': 'HYG/2026/03104',
        'Patient Name': 'Chidinma Nwankwo',
        'Service / Procedure': 'Emergency Appendectomy + 3-Day Ward',
        'Billed Amount (NGN)': 480000,
        'Paid Amount (NGN)': 260000,
        'PA Code': 'PA-HYG-774120',
        'HMO Remark': 'Tariff adjusted by desk',
        'Bank Verified': true,
      },
      {
        'Enrollee ID': 'HYG/2026/03118',
        'Patient Name': 'Babatunde Fashakin',
        'Service / Procedure': 'Cranial CT Scan with Contrast',
        'Billed Amount (NGN)': 165000,
        'Paid Amount (NGN)': 0,
        'PA Code': 'PA-HYG-774199',
        'HMO Remark': 'Rejected - Missing PA code',
        'Bank Verified': true,
      },
      {
        'Enrollee ID': 'AXA/LA/91820',
        'Patient Name': 'Aisha Mohammed',
        'Service / Procedure': 'Antenatal Delivery Package',
        'Billed Amount (NGN)': 320000,
        'Paid Amount (NGN)': 320000,
        'PA Code': 'PA-AXA-551900',
        'HMO Remark': 'Paid in full',
        'Bank Verified': true,
      },
    ],
    wholesale_trade: [
      {
        'Invoice Ref': 'INV-94102',
        'Retailer Name': 'Obinna Building Mart',
        Goods: '250 Bags Dangote Cement (14-Day Credit)',
        'Invoice Amount': 2250000,
        'Paid Amount': 2250000,
        Remark: 'OPay WhatsApp screenshot only',
        'Bank Verified': false,
      },
      {
        'Invoice Ref': 'INV-94119',
        'Retailer Name': 'Alhaja Silifat Stores',
        Goods: '180 Cartons Indomie & Oil',
        'Invoice Amount': 1420000,
        'Paid Amount': 700000,
        Remark: 'Part transfer from daughter account',
        'Bank Verified': true,
      },
    ],
    logistics_ports: [
      {
        'Container / Ref': 'MSKU-7741902',
        Subject: '40ft Container Deposit (Tin Can)',
        Description: 'Unrefunded Container Deposit Post-EIR',
        'Expected Amount': 1200000,
        'Paid Amount': 0,
        'Auth / EIR': 'EIR-TC-261201',
        Remark: 'Awaiting Maersk deposit refund',
        'Bank Verified': true,
      },
      {
        'Container / Ref': 'DET-2026-884',
        Subject: 'Truck APP-912-XA',
        Description: '3 Days Factory Detention @ ₦185k/day',
        'Expected Amount': 555000,
        'Paid Amount': 0,
        'Auth / EIR': 'GATE-AGB-904',
        Remark: 'Unpaid corporate detention',
        'Bank Verified': true,
      },
    ],
    estates_facilities: [
      {
        'Unit Ref': 'UNIT-D2A-Q4',
        Resident: 'Engr. Kayode Ajayi',
        Levy: 'Q4 Service Charge & Band-A Diesel Reserve',
        'Billed Amount': 950000,
        'Paid Amount': 0,
        Remark: 'Overdue 45 days',
        'Bank Verified': true,
      },
      {
        'Unit Ref': 'UNIT-E5C-Q4',
        Resident: 'Mrs. Uche Nwachukwu',
        Levy: 'Q4 Estate Service Charge',
        'Billed Amount': 950000,
        'Paid Amount': 950000,
        Remark: 'Unverified WhatsApp alert',
        'Bank Verified': false,
      },
    ],
    credit_mfb: [
      {
        'Loan ID': 'LN-ABJ-88210',
        Borrower: 'Kabiru Yusuf',
        Facility: 'SME Working Capital Tranche #3 (42 DPD)',
        'Expected Amount': 750000,
        'Paid Amount': 250000,
        Remark: 'Partial transfer via Moniepoint',
        'Bank Verified': true,
      },
      {
        'Loan ID': 'SOL-26-9914',
        Borrower: 'Nkechi Okonkwo',
        Facility: '5kVA Solar Asset Lease Installment (38 DPD)',
        'Expected Amount': 420000,
        'Paid Amount': 0,
        Remark: 'Overdue installment',
        'Bank Verified': true,
      },
    ],
  };

  const worksheet = XLSX.utils.json_to_sheet(sampleMap[packId]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'AuditBatch');
  return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;
}
