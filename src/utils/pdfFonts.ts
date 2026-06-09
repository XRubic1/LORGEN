import type { jsPDF } from 'jspdf';

const FONT_REGULAR = 'fonts/CenturySchoolbook-Regular.ttf';
const FONT_BOLD = 'fonts/CenturySchoolbook-Bold.ttf';
const FONT_FAMILY = 'CenturySchoolbook';

/** Converts an ArrayBuffer to a base64 string for jsPDF font embedding */
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 8192;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

/** Loads a font file from public/ as base64 */
async function loadFontBase64(path: string): Promise<string> {
  const url = `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load font: ${path}`);
  }
  return arrayBufferToBase64(await response.arrayBuffer());
}

/** Registers Century Schoolbook regular + bold; falls back to Times if fonts are missing */
export async function registerPdfFonts(doc: jsPDF): Promise<string> {
  try {
    const [regular, bold] = await Promise.all([
      loadFontBase64(FONT_REGULAR),
      loadFontBase64(FONT_BOLD),
    ]);

    doc.addFileToVFS(FONT_REGULAR, regular);
    doc.addFont(FONT_REGULAR, FONT_FAMILY, 'normal');
    doc.addFileToVFS(FONT_BOLD, bold);
    doc.addFont(FONT_BOLD, FONT_FAMILY, 'bold');

    return FONT_FAMILY;
  } catch {
    return 'times';
  }
}

export function setFontStyle(doc: jsPDF, family: string, style: 'normal' | 'bold'): void {
  doc.setFont(family, style === 'bold' ? 'bold' : 'normal');
}
