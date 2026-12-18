import PDFDocument from 'pdfkit';
import type { AuditSummary, IndustryPackDefinition, Tenant } from '@recoupos/core';

/** Formats kobo using clean bank-standard NGN prefix for crisp Helvetica PDF rendering. */
function formatPdfNaira(kobo: number): string {
  const sign = kobo < 0 ? '-' : '';
  const naira = Math.abs(kobo) / 100;
  return `${sign}NGN ${naira.toLocaleString('en-NG', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

/**
 * Generates a sleek, print-ready, soft sky-blue branded Executive Leakage Report PDF
 * ready to email, print, or WhatsApp directly to a Nigerian MD / Hospital CMD / CFO.
 */
export function generateExecutiveLeakagePdf(
  tenant: Tenant,
  pack: IndustryPackDefinition,
  summary: AuditSummary,
  generatedAtIso: string = new Date().toISOString(),
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 44,
      info: {
        Title: `RecoupOS Executive Leakage Report — ${tenant.name}`,
        Author: 'RecoupOS Technologies Ltd',
        Subject: `${pack.name} Forensic Audit`,
      },
    });

    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const pageWidth = doc.page.width;
    const contentWidth = pageWidth - 88;
    const feePct = (tenant.recoveryFeeBps / 100).toFixed(1);
    const netToClientKobo = Math.max(
      0,
      summary.totalRecoverableLeakageKobo - summary.estimatedCommissionKobo,
    );

    // 1. Soft Sky-Blue Executive Top Banner
    doc.rect(0, 0, pageWidth, 108).fill('#f0f9ff');
    doc.rect(0, 0, pageWidth, 5).fill('#38bdf8');

    doc
      .fillColor('#0284c7')
      .font('Helvetica-Bold')
      .fontSize(10)
      .text('RECOUPOS  ·  AUTONOMOUS REVENUE RECOVERY AUDIT', 44, 24, { characterSpacing: 0.8 });

    doc
      .fillColor('#0f172a')
      .font('Helvetica-Bold')
      .fontSize(20)
      .text(tenant.name, 44, 42, { width: contentWidth - 130 });

    doc
      .fillColor('#475569')
      .font('Helvetica')
      .fontSize(9.5)
      .text(`${pack.name}  |  ${tenant.city}  |  Audit Date: ${generatedAtIso.slice(0, 10)}`, 44, 72);

    // Right Pill Badge
    doc.roundedRect(pageWidth - 164, 30, 120, 26, 13).fill('#e0f2fe');
    doc
      .fillColor('#0369a1')
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .text('NDPA 2023 VERIFIED', pageWidth - 154, 39, { width: 100, align: 'center' });

    // 2. Four Headline KPI Summary Cards
    const cardY = 126;
    const cardGap = 10;
    const cardW = (contentWidth - cardGap * 3) / 4;
    const kpis = [
      {
        label: 'AUDITED BILLED',
        value: formatPdfNaira(summary.totalExpectedKobo),
        sub: `${summary.totalObligations} line items`,
        bg: '#f8fafc',
        border: '#e2e8f0',
        valColor: '#0f172a',
      },
      {
        label: 'BANK VERIFIED',
        value: formatPdfNaira(summary.totalSettledKobo),
        sub: 'Confirmed credits',
        bg: '#f8fafc',
        border: '#e2e8f0',
        valColor: '#0369a1',
      },
      {
        label: 'RECOVERABLE LEAK',
        value: formatPdfNaira(summary.totalRecoverableLeakageKobo),
        sub: `${summary.leakageRatePct}% leakage rate`,
        bg: '#f0f9ff',
        border: '#7dd3fc',
        valColor: '#0284c7',
      },
      {
        label: `SUCCESS FEE (${feePct}%)`,
        value: formatPdfNaira(summary.estimatedCommissionKobo),
        sub: 'NGN 0 upfront cost',
        bg: '#f8fafc',
        border: '#bae6fd',
        valColor: '#1d4ed8',
      },
    ];

    kpis.forEach((kpi, idx) => {
      const x = 44 + idx * (cardW + cardGap);
      doc.roundedRect(x, cardY, cardW, 66, 8).fillAndStroke(kpi.bg, kpi.border);
      doc
        .fillColor('#64748b')
        .font('Helvetica-Bold')
        .fontSize(7)
        .text(kpi.label, x + 10, cardY + 11, { width: cardW - 20 });
      doc
        .fillColor(kpi.valColor)
        .font('Helvetica-Bold')
        .fontSize(12)
        .text(kpi.value, x + 10, cardY + 26, { width: cardW - 20 });
      doc
        .fillColor('#64748b')
        .font('Helvetica')
        .fontSize(7.5)
        .text(kpi.sub, x + 10, cardY + 46, { width: cardW - 20 });
    });

    // 3. Outcome Value Callout Strip
    const stripY = 208;
    doc.roundedRect(44, stripY, contentWidth, 42, 8).fillAndStroke('#e0f2fe', '#7dd3fc');
    doc
      .fillColor('#0c4a6e')
      .font('Helvetica-Bold')
      .fontSize(9.5)
      .text(
        `Projected Net Cash Returned to ${tenant.name}: ${formatPdfNaira(netToClientKobo)}`,
        56,
        stripY + 10,
      );
    doc
      .fillColor('#0369a1')
      .font('Helvetica')
      .fontSize(8)
      .text(
        `Zero upfront retainer. RecoupOS invoices ${feePct}% strictly after verified cash credits land in your corporate bank account.`,
        56,
        stripY + 25,
      );

    // 4. Leakage Breakdown by Counterparty
    let cursorY = 270;
    doc
      .fillColor('#0f172a')
      .font('Helvetica-Bold')
      .fontSize(11)
      .text(`1. Leakage Breakdown by ${pack.counterpartyLabel}`, 44, cursorY);
    cursorY += 18;

    // Table Header
    doc.rect(44, cursorY, contentWidth, 20).fill('#f1f5f9');
    doc.fillColor('#475569').font('Helvetica-Bold').fontSize(7.5);
    doc.text(pack.counterpartyLabel.toUpperCase(), 52, cursorY + 6, { width: 175 });
    doc.text('EXPECTED', 235, cursorY + 6, { width: 85, align: 'right' });
    doc.text('VERIFIED PAID', 325, cursorY + 6, { width: 85, align: 'right' });
    doc.text('RECOVERABLE', 415, cursorY + 6, { width: 85, align: 'right' });
    doc.text('SCORE', 506, cursorY + 6, { width: 40, align: 'right' });
    cursorY += 20;

    summary.byCounterparty.forEach((cp, index) => {
      if (index % 2 === 1) {
        doc.rect(44, cursorY, contentWidth, 20).fill('#f8fafc');
      }
      doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(8);
      doc.text(cp.counterpartyName, 52, cursorY + 6, { width: 175, ellipsis: true });
      doc.fillColor('#334155').font('Helvetica').fontSize(8);
      doc.text(formatPdfNaira(cp.expectedKobo), 235, cursorY + 6, { width: 85, align: 'right' });
      doc.text(formatPdfNaira(cp.settledKobo), 325, cursorY + 6, { width: 85, align: 'right' });
      doc.fillColor('#0284c7').font('Helvetica-Bold').fontSize(8);
      doc.text(formatPdfNaira(cp.recoverableLeakageKobo), 415, cursorY + 6, {
        width: 85,
        align: 'right',
      });
      doc.fillColor('#475569').font('Helvetica').fontSize(8);
      doc.text(`${cp.reliabilityScore}/100`, 506, cursorY + 6, { width: 40, align: 'right' });
      cursorY += 20;
    });

    // 5. High-Priority Itemized Recovery Targets
    cursorY += 18;
    doc
      .fillColor('#0f172a')
      .font('Helvetica-Bold')
      .fontSize(11)
      .text('2. Priority Evidence-Backed Recovery Targets', 44, cursorY);
    cursorY += 18;

    const topTargets = summary.entries
      .filter((e) => e.recoverableKobo > 0)
      .sort((a, b) => b.recoverableKobo - a.recoverableKobo)
      .slice(0, 8);

    topTargets.forEach((item) => {
      if (cursorY > 730) {
        doc.addPage();
        cursorY = 48;
      }

      doc.roundedRect(44, cursorY, contentWidth, 56, 6).fillAndStroke('#ffffff', '#e2e8f0');
      doc
        .fillColor('#0284c7')
        .font('Helvetica-Bold')
        .fontSize(8)
        .text(`[${item.externalRef}]  ${item.subjectName} — ${item.counterpartyName}`, 54, cursorY + 8, {
          width: 340,
          ellipsis: true,
        });
      doc
        .fillColor('#0f172a')
        .font('Helvetica-Bold')
        .fontSize(9.5)
        .text(formatPdfNaira(item.recoverableKobo), 400, cursorY + 7, {
          width: contentWidth - 366,
          align: 'right',
        });

      doc
        .fillColor('#334155')
        .font('Helvetica')
        .fontSize(7.8)
        .text(item.explanation, 54, cursorY + 23, { width: contentWidth - 20, height: 22, ellipsis: true });
      doc
        .fillColor('#0369a1')
        .font('Helvetica-Bold')
        .fontSize(7.2)
        .text(`Action: ${item.recommendedAction}`, 54, cursorY + 42, {
          width: contentWidth - 20,
          height: 12,
          ellipsis: true,
        });

      cursorY += 63;
    });

    // Footer Sign-Off
    const footerY = Math.min(785, Math.max(cursorY + 12, 760));
    doc
      .moveTo(44, footerY)
      .lineTo(pageWidth - 44, footerY)
      .strokeColor('#cbd5e1')
      .lineWidth(0.5)
      .stroke();
    doc
      .fillColor('#64748b')
      .font('Helvetica')
      .fontSize(7.5)
      .text(
        `Generated autonomously by RecoupOS (${pack.subdomain})  ·  Standard: ${pack.regulatorOrStandard}  ·  Deterministic Integer-Kobo Ledger`,
        44,
        footerY + 8,
        { width: contentWidth, align: 'center' },
      );

    doc.end();
  });
}
