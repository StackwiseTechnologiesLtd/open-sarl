import type { Locale } from "@/lib/i18n";

export type DocumentId = "capability-us-drc-en" | "capability-bilingual" | "project-sheets-donor-en";

export type DocumentTitleKey = "capabilityUsDrcEn" | "capabilityBilingual" | "projectSheetsDonor";

export type DocumentEntry = {
  id: DocumentId;
  downloadName: string;
  titleKey: DocumentTitleKey;
};

export const documentCatalog: DocumentEntry[] = [
  {
    id: "capability-us-drc-en",
    downloadName: "OPEN_Capability_Statement_US-DRC_EN.pdf",
    titleKey: "capabilityUsDrcEn",
  },
  {
    id: "capability-bilingual",
    downloadName: "OPEN_Capability_Statement_Bilingual_EN-FR.pdf",
    titleKey: "capabilityBilingual",
  },
  {
    id: "project-sheets-donor-en",
    downloadName: "OPEN_Project_Sheets_Donor_EN.pdf",
    titleKey: "projectSheetsDonor",
  },
];

export function getDocument(id: string): DocumentEntry | undefined {
  return documentCatalog.find((item) => item.id === id);
}

export function isDocumentId(id: string): id is DocumentId {
  return documentCatalog.some((item) => item.id === id);
}

/** Public reading address. Same stationery as the PDF download. */
export function documentSharePath(locale: Locale, id: DocumentId) {
  return `/${locale}/share/${id}`;
}
