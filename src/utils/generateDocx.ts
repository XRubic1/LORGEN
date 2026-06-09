import Docxtemplater from 'docxtemplater';
import { saveAs } from 'file-saver';
import PizZip from 'pizzip';
import type { ReleaseLetterData } from '../types/loadForm';

/** Fetches the prepared DOCX template from the public folder */
async function fetchTemplate(): Promise<ArrayBuffer> {
  const response = await fetch(`${import.meta.env.BASE_URL}template.docx`);
  if (!response.ok) {
    throw new Error('Failed to load release letter template.');
  }
  return response.arrayBuffer();
}

/** Fills the DOCX template and triggers a browser download */
export async function generateDocx(data: ReleaseLetterData): Promise<void> {
  const templateBuffer = await fetchTemplate();
  const zip = new PizZip(templateBuffer);

  const doc = new Docxtemplater(zip, {
    paragraphLoop: true,
    linebreaks: true,
  });

  doc.render({
    loadId: data.loadId,
    carrierName: data.carrierName,
    carrierState: data.carrierState,
    carrierMc: data.carrierMc,
    debtorName: data.debtorName,
    brokerState: data.brokerState,
    brokerMc: data.brokerMc,
    date: data.date,
  });

  const blob = doc.getZip().generate({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });

  saveAs(blob, `RELEASE LETTER - Load ${data.loadId}.docx`);
}
