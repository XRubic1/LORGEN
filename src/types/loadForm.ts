/** Shared carrier and broker details for all loads on a release letter batch */
export interface SharedLetterDetails {
  carrierName: string;
  carrierState: string;
  carrierMc: string;
  debtorName: string;
  brokerState: string;
  brokerMc: string;
}

/** A single load entry — only the load ID varies per letter */
export interface LoadEntry {
  id: string;
  loadId: string;
}

/** Full data needed to render one release letter */
export interface ReleaseLetterData extends SharedLetterDetails {
  loadId: string;
  date: string;
}

export type OutputFormat = 'pdf' | 'docx' | 'both';
