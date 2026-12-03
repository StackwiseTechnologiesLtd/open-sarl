import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { MailTemplate } from "@/lib/mail/types";

export type FileSignaturesData = {
  overrides: MailTemplate[];
  custom: MailTemplate[];
  hidden: string[];
};

function signaturesFilePath(): string {
  const base = process.env.MAIL_DATA_DIR?.trim() || path.join(process.cwd(), ".data", "mail");
  return path.join(base, "signatures.json");
}

const emptyFileData = (): FileSignaturesData => ({ overrides: [], custom: [], hidden: [] });

export async function fileLoadSignatures(): Promise<FileSignaturesData> {
  try {
    const raw = await readFile(signaturesFilePath(), "utf8");
    const parsed = JSON.parse(raw) as FileSignaturesData;
    return {
      overrides: parsed.overrides ?? [],
      custom: parsed.custom ?? [],
      hidden: parsed.hidden ?? [],
    };
  } catch {
    return emptyFileData();
  }
}

export async function fileSaveSignatures(data: FileSignaturesData): Promise<void> {
  const file = signaturesFilePath();
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(data, null, 2), "utf8");
}