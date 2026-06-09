import { jsPDF } from 'jspdf';
import type { ReleaseLetterData } from '../types/loadForm';
import { buildLetterBody } from './letterHelpers';
import { registerPdfFonts, setFontStyle } from './pdfFonts';
import { loadImageAsset, loadImageWithOpacity, scaleToWidth } from './pdfAssets';

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN = 54;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

const HEADER_LOGO_PATH = 'assets/logo-header.jpg';
/** One vertical line of spacing at body font size (~3 used for extra gaps) */
const LINE_SPACE = 15;

/** Word-wraps text and returns the new Y position after drawing */
function drawWrappedText(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const lines = doc.splitTextToSize(text, maxWidth) as string[];
  doc.text(lines, x, y);
  return y + lines.length * lineHeight;
}

/** Draws a large centered transparent logo watermark (canvas-based opacity) */
function drawWatermark(
  doc: jsPDF,
  dataUrl: string,
  imgWidth: number,
  imgHeight: number,
): void {
  const targetWidth = 400;
  const { width, height } = scaleToWidth(imgWidth, imgHeight, targetWidth);
  const x = (PAGE_WIDTH - width) / 2;
  const y = PAGE_HEIGHT * 0.38 - height / 2;

  doc.addImage(dataUrl, 'PNG', x, y, width, height);
}

/** Draws logo + contact block stacked on the top left, matching the Word template */
function drawLetterhead(
  doc: jsPDF,
  fontFamily: string,
  logoDataUrl: string,
  logoWidth: number,
  logoHeight: number,
): number {
  const logoTargetWidth = 118;
  const logo = scaleToWidth(logoWidth, logoHeight, logoTargetWidth);
  const logoX = MARGIN;
  const logoY = MARGIN - 6;

  doc.addImage(logoDataUrl, 'JPEG', logoX, logoY, logo.width, logo.height);

  let y = logoY + logo.height + 6;

  doc.setFont(fontFamily, 'normal');
  doc.setFontSize(9);
  doc.setTextColor(60, 60, 60);

  doc.text('745 McClintock Dr., Suite 320, Burr Ridge IL 60527  P: 708-585-5377', MARGIN, y);
  y += 12;
  doc.text('www.trufunding.net    contact@trufunding.net', MARGIN, y);

  return y + 22;
}

/** Generates a one-page PDF release letter matching the TRU Funding Word template */
export async function generatePdf(data: ReleaseLetterData): Promise<void> {
  const [headerLogo, watermarkLogo] = await Promise.all([
    loadImageAsset(HEADER_LOGO_PATH),
    loadImageWithOpacity(HEADER_LOGO_PATH, 0.16),
  ]);

  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  const fontFamily = await registerPdfFonts(doc);

  drawWatermark(doc, watermarkLogo.dataUrl, watermarkLogo.width, watermarkLogo.height);

  let y = drawLetterhead(doc, fontFamily, headerLogo.dataUrl, headerLogo.width, headerLogo.height);

  doc.setTextColor(0, 0, 0);
  setFontStyle(doc, fontFamily, 'bold');
  doc.setFontSize(11);
  doc.text('RELEASE LETTER', PAGE_WIDTH / 2, y, { align: 'center' });
  setFontStyle(doc, fontFamily, 'normal');
  doc.setFontSize(11);
  doc.text(data.date, PAGE_WIDTH - MARGIN, y, { align: 'right' });

  y += 22 + LINE_SPACE * 3;
  doc.text('To whom it may Concern', MARGIN, y);

  y += 22 + LINE_SPACE * 3;
  doc.setFontSize(11);
  const { opening, authorization } = buildLetterBody(data);
  const bodyText = `${opening} ${authorization}`;

  y = drawWrappedText(doc, bodyText, MARGIN, y, CONTENT_WIDTH, 15);

  y += 28;
  doc.text('By:', MARGIN, y);
  y += 32;
  doc.setDrawColor(0, 0, 0);
  doc.line(MARGIN, y, MARGIN + 180, y);
  y += 14;
  doc.setFontSize(11);
  doc.text('Authorized Agent – TRU Funding LLC', MARGIN, y);

  doc.save(`RELEASE LETTER - Load ${data.loadId}.pdf`);
}
