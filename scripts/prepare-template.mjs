/**
 * Prepares the release letter DOCX template with docxtemplater placeholders.
 * Run: node scripts/prepare-template.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import PizZip from 'pizzip';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

const sourceDocx = path.join(root, 'RELEASE LETTER - Load#.docx');
const outputDocx = path.join(root, 'public', 'template.docx');
const assetsDir = path.join(root, 'public', 'assets');
const fontsDir = path.join(root, 'public', 'fonts');
const mediaDir = path.join(root, 'blank_lor_extracted', 'word', 'media');

const replacements = [
  ['LD49598SH', '{loadId}'],
  ['RONIN FREIGHT LOGISTICS LLC', '{carrierName}'],
  ['1315178', '{carrierMc}'],
  ['FREIGHTSOURCE LLC', '{debtorName}'],
  ['25039', '{brokerMc}'],
];

/** Word splits dates across multiple runs — replace with a single {date} placeholder */
function replaceSplitDates(xml) {
  const dateRunPattern =
    /<w:r(?:\s[^>]*)?><w:t>(?:\d|\/)<\/w:t><\/w:r>(?:<w:r(?:\s[^>]*)?><w:t>(?:\d|\/)<\/w:t><\/w:r>)*<w:r(?:\s[^>]*)?><w:t>\/\d{4}<\/w:t><\/w:r>/g;
  return xml.replace(dateRunPattern, '<w:r><w:t>{date}</w:t></w:r>');
}

/** Replace broker/carrier state only in context to avoid wrong matches */
function replaceStates(xml) {
  return xml
    .replace(/(an\s*<\/w:t>[\s\S]*?<w:t[^>]*>)AZ(<\/w:t>)/g, '$1{carrierState}$2')
    .replace(/(a\s*<\/w:t>[\s\S]*?<w:t[^>]*>)GA(\s*<\/w:t>[\s\S]*?mpany)/g, '$1{brokerState}$2');
}

function prepareTemplate() {
  if (!fs.existsSync(sourceDocx)) {
    console.error('Source DOCX not found:', sourceDocx);
    process.exit(1);
  }

  copyPdfAssets();
  copyPdfFonts();

  const content = fs.readFileSync(sourceDocx, 'binary');
  const zip = new PizZip(content);
  let documentXml = zip.file('word/document.xml').asText();

  for (const [from, to] of replacements) {
    documentXml = documentXml.split(from).join(to);
  }

  documentXml = replaceStates(documentXml);
  documentXml = replaceSplitDates(documentXml);

  zip.file('word/document.xml', documentXml);

  fs.mkdirSync(path.dirname(outputDocx), { recursive: true });
  fs.writeFileSync(outputDocx, zip.generate({ type: 'nodebuffer' }));
  console.log('Template written to', outputDocx);
}

/** Copies header and watermark logos from the blank LOR docx for PDF generation */
function copyPdfAssets() {
  const headerSrc = path.join(mediaDir, 'image2.jpg');
  const watermarkSrc = path.join(mediaDir, 'image1.jpg');

  if (!fs.existsSync(headerSrc) || !fs.existsSync(watermarkSrc)) {
    console.warn('PDF logo assets not found — extract Blank LOR.docx first or keep public/assets/');
    return;
  }

  fs.mkdirSync(assetsDir, { recursive: true });
  fs.copyFileSync(headerSrc, path.join(assetsDir, 'logo-header.jpg'));
  fs.copyFileSync(watermarkSrc, path.join(assetsDir, 'logo-watermark.jpg'));
  console.log('PDF logo assets copied to', assetsDir);
}

/** Copies Century Schoolbook fonts from Windows when available (for PDF generation) */
function copyPdfFonts() {
  const winFonts = process.env.WINDIR
    ? path.join(process.env.WINDIR, 'Fonts')
    : 'C:\\Windows\\Fonts';
  const regularSrc = path.join(winFonts, 'CENSCBK.TTF');
  const boldSrc = path.join(winFonts, 'SCHLBKB.TTF');
  const regularDest = path.join(fontsDir, 'CenturySchoolbook-Regular.ttf');
  const boldDest = path.join(fontsDir, 'CenturySchoolbook-Bold.ttf');

  if (!fs.existsSync(regularSrc) || !fs.existsSync(boldSrc)) {
    if (fs.existsSync(regularDest) && fs.existsSync(boldDest)) {
      console.log('Using existing PDF fonts in', fontsDir);
    } else {
      console.warn('Century Schoolbook fonts not found — copy TTF files to public/fonts/');
    }
    return;
  }

  fs.mkdirSync(fontsDir, { recursive: true });
  fs.copyFileSync(regularSrc, regularDest);
  fs.copyFileSync(boldSrc, boldDest);
  console.log('PDF fonts copied to', fontsDir);
}

prepareTemplate();
