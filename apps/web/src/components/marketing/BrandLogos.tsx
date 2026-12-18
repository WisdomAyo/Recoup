'use client';

import React from 'react';

export type BrandKey =
  | 'whatsapp'
  | 'gemini'
  | 'paystack'
  | 'opay'
  | 'moniepoint'
  | 'mono'
  | 'postgres'
  | 'excel'
  | 'pdf'
  | 'gtbank'
  | 'maersk'
  | 'cloudflare'
  | 'postmark'
  | 'nibss'
  | 'nhia'
  | 'fccpc';

interface BrandLogoProps {
  brand: BrandKey;
  className?: string;
}

/**
 * Crisp, authentic SVG brand emblems for all Nigerian fintech, logistics,
 * healthcare, and AI infrastructure services used across RecoupOS.
 */
export function BrandLogo({ brand, className = 'h-6 w-6' }: BrandLogoProps) {
  switch (brand) {
    case 'whatsapp':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-label="WhatsApp">
          <rect width="32" height="32" rx="9" fill="#25D366" />
          <path
            d="M16.05 7C11.08 7 7.05 11.03 7.05 16c0 1.76.5 3.4 1.38 4.79L7 25l4.35-1.39A8.95 8.95 0 0 0 16.05 25c4.97 0 9-4.03 9-9s-4.03-9-9-9Z"
            stroke="#fff"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M13.3 12.1c-.2-.45-.42-.46-.61-.47h-.52c-.18 0-.47.07-.72.34-.25.27-.95.93-.95 2.26 0 1.33.97 2.62 1.11 2.8.14.18 1.88 3 4.64 4.08 2.29.9 2.76.72 3.26.68.5-.05 1.6-.65 1.83-1.28.22-.63.22-1.17.16-1.28-.07-.11-.25-.18-.52-.32-.27-.14-1.6-.79-1.85-.88-.25-.09-.43-.14-.61.14-.18.27-.7.88-.86 1.06-.16.18-.32.2-.59.07-.27-.14-1.15-.42-2.18-1.35-.81-.72-1.35-1.61-1.51-1.88-.16-.27-.02-.42.12-.55.12-.12.27-.32.41-.47.14-.16.18-.27.27-.45.09-.18.05-.34-.02-.47-.07-.14-.59-1.47-.83-2.01Z"
            fill="#fff"
          />
        </svg>
      );

    case 'gemini':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-label="Google Gemini">
          <defs>
            <linearGradient id="geminiGrad" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#4285F4" />
              <stop offset="0.55" stopColor="#7B61FF" />
              <stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          <rect width="32" height="32" rx="9" fill="#EEF4FF" />
          <path
            d="M16 5.5C16.9 11.4 20.6 15.1 26.5 16C20.6 16.9 16.9 20.6 16 26.5C15.1 20.6 11.4 16.9 5.5 16C11.4 15.1 15.1 11.4 16 5.5Z"
            fill="url(#geminiGrad)"
          />
        </svg>
      );

    case 'paystack':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-label="Paystack">
          <rect width="32" height="32" rx="9" fill="#0BA4DB" />
          <rect x="7.5" y="9" width="17" height="2.8" rx="1.4" fill="#fff" />
          <rect x="7.5" y="13.5" width="17" height="2.8" rx="1.4" fill="#fff" />
          <rect x="7.5" y="18" width="17" height="2.8" rx="1.4" fill="#fff" />
          <rect x="7.5" y="22.5" width="10.5" height="2.8" rx="1.4" fill="#B8F0FF" />
        </svg>
      );

    case 'opay':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-label="OPay">
          <rect width="32" height="32" rx="9" fill="#1DCF9F" />
          <circle cx="16" cy="16" r="7.5" stroke="#fff" strokeWidth="3.6" />
          <path d="M9.5 19.5A7.5 7.5 0 0 1 13 9.2" stroke="#1E1B4B" strokeWidth="3.6" strokeLinecap="round" />
        </svg>
      );

    case 'moniepoint':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-label="Moniepoint">
          <rect width="32" height="32" rx="9" fill="#0361F0" />
          <path
            d="M7.5 22V10.5L13.2 17.5L16 14L18.8 17.5L24.5 10.5V22"
            stroke="#fff"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="9.5" r="2" fill="#7DD3FC" />
        </svg>
      );

    case 'mono':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-label="Mono">
          <rect width="32" height="32" rx="9" fill="#182CD1" />
          <rect x="8.5" y="9" width="4.2" height="14" rx="2.1" fill="#fff" />
          <rect x="19.3" y="9" width="4.2" height="14" rx="2.1" fill="#fff" />
          <path
            d="M11 11.5L16 17.2L21 11.5"
            stroke="#93C5FD"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'postgres':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-label="PostgreSQL">
          <rect width="32" height="32" rx="9" fill="#336791" />
          <path
            d="M10.5 13.5C10.5 10 13.3 8 16.6 8C20.2 8 22.5 10.5 22.5 14C22.5 17.2 20.5 19.2 19.8 22.5C19.5 23.8 18.2 24.4 17.3 23.6C16.6 23 16.5 21.8 16.5 20.5V19H14.5C12.2 19 10.5 16.8 10.5 13.5Z"
            stroke="#fff"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="14.5" cy="13.2" r="1.2" fill="#fff" />
          <path d="M19.8 14.5C21.8 14.5 23.5 13.5 24 11.5" stroke="#BAE6FD" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'excel':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-label="Microsoft Excel">
          <rect width="32" height="32" rx="9" fill="#1D6F42" />
          <rect x="14" y="8" width="11" height="16" rx="2" fill="#33A867" />
          <path d="M14 13.3h11M14 18.7h11M19.5 8v16" stroke="#1D6F42" strokeWidth="1.2" />
          <rect x="6.5" y="10" width="12" height="12" rx="2.5" fill="#107C41" stroke="#fff" strokeWidth="1.2" />
          <path d="M10.2 13.3l4.6 5.4M14.8 13.3l-4.6 5.4" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'pdf':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-label="PDF Document">
          <rect width="32" height="32" rx="9" fill="#E11D48" />
          <path
            d="M10 7.5h8.2L22.5 12v12.5a1.5 1.5 0 0 1-1.5 1.5H10a1.5 1.5 0 0 1-1.5-1.5V9A1.5 1.5 0 0 1 10 7.5Z"
            fill="#fff"
          />
          <path d="M18 7.5V12h4.5" fill="#FDA4AF" />
          <rect x="10.5" y="16.5" width="11" height="6" rx="1.5" fill="#E11D48" />
          <text x="16" y="21.1" textAnchor="middle" fill="#fff" fontSize="5.2" fontWeight="800" fontFamily="sans-serif">
            PDF
          </text>
        </svg>
      );

    case 'gtbank':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-label="GTBank">
          <rect width="32" height="32" rx="9" fill="#DD4F05" />
          <rect x="18.5" y="7.5" width="6" height="6" rx="1" fill="#fff" />
          <text x="8" y="24" fill="#fff" fontSize="8.5" fontWeight="800" fontFamily="sans-serif">
            GTCO
          </text>
        </svg>
      );

    case 'maersk':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-label="Maersk">
          <rect width="32" height="32" rx="9" fill="#42B0D5" />
          <path
            d="M16 6.5l1.8 6.2 6.2-1.9-3.9 5.2 5 4.2-6.4-.4L16 25.5l-2.7-5.7-6.4.4 5-4.2-3.9-5.2 6.2 1.9L16 6.5Z"
            fill="#fff"
          />
        </svg>
      );

    case 'cloudflare':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-label="Cloudflare">
          <rect width="32" height="32" rx="9" fill="#FFF7ED" />
          <path
            d="M22.2 20.5H10.4a3.6 3.6 0 0 1-.4-7.18 5.4 5.4 0 0 1 10.3-1.42 4.1 4.1 0 0 1 1.9 8.6Z"
            fill="#F38020"
          />
          <path d="M22.5 15.8h3.3a2.35 2.35 0 0 1 0 4.7h-3.3v-4.7Z" fill="#FAAE40" />
        </svg>
      );

    case 'postmark':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-label="Postmark">
          <rect width="32" height="32" rx="9" fill="#FFDE00" />
          <rect x="7" y="10" width="18" height="12" rx="2.5" stroke="#1E293B" strokeWidth="2.1" />
          <path d="M8.5 11.5L16 17l7.5-5.5" stroke="#1E293B" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'nibss':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-label="NIBSS">
          <rect width="32" height="32" rx="9" fill="#0F766E" />
          <path d="M8 22h16M10 19v-7M16 19v-7M22 19v-7M8.5 12L16 8l7.5 4" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'nhia':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-label="NHIA">
          <rect width="32" height="32" rx="9" fill="#0284C7" />
          <path d="M16 6.5l8 3.2v6c0 5-3.4 8.6-8 10.3-4.6-1.7-8-5.3-8-10.3v-6l8-3.2Z" stroke="#fff" strokeWidth="1.8" />
          <path d="M16 12v7M12.5 15.5h7" stroke="#fff" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );

    case 'fccpc':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-label="FCCPC">
          <rect width="32" height="32" rx="9" fill="#1E3A8A" />
          <path d="M16 7.5v16M10 11.5h12M9 17.5l2.5-5 2.5 5H9ZM18 17.5l2.5-5 2.5 5H18ZM12.5 23.5h7" stroke="#93C5FD" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}
