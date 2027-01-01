/**
 * Minimal single-page PDF writer — the placeholder deliverable served in
 * local mode (no InsForge storage bucket configured). Standard Helvetica,
 * ASCII only, one page. Not a typesetter: a receipt-class PDF that opens
 * everywhere.
 */

function escapePdfText(text: string): string {
  const ascii = text
    .normalize('NFKD')
    .replace(/[^\x20-\x7e]/g, '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
  return ascii;
}

function wrap(line: string, max: number): string[] {
  const words = line.split(/\s+/).filter(Boolean);
  const out: string[] = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > max && current) {
      out.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) out.push(current);
  return out.length > 0 ? out : [''];
}

export interface PdfLine {
  text: string;
  /** 0 = title, 1 = body, 2 = small mono-ish footer. */
  level?: 0 | 1 | 2;
}

export function buildSimplePdf(title: string, lines: string[]): Uint8Array {
  const content: string[] = ['BT'];
  let y = 780;
  content.push(`/F2 22 Tf 1 0 0 1 56 ${y} Tm (${escapePdfText(title)}) Tj`);
  y -= 40;
  for (const raw of lines) {
    for (const l of wrap(raw, 92)) {
      if (y < 60) break;
      content.push(`/F1 11 Tf 1 0 0 1 56 ${y} Tm (${escapePdfText(l)}) Tj`);
      y -= 17;
    }
    if (y < 60) break;
  }
  content.push('ET');
  const stream = content.join('\n');

  const objects: string[] = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  objects.forEach((body, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return new TextEncoder().encode(pdf);
}
