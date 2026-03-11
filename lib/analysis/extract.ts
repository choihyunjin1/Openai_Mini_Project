import mammoth from "mammoth";
import pdfParse from "pdf-parse";
import * as XLSX from "xlsx";
import type { ExtractedAttachment } from "@/lib/types";

function normalizeText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function fallbackPdfText(buffer: Buffer) {
  const source = buffer.toString("latin1");
  const matches = [...source.matchAll(/\(([^()]+)\)/g)].map((match) => match[1]);
  return normalizeText(matches.join(" "));
}

export async function extractAttachmentText(
  filename: string,
  mimeType: string,
  buffer: Buffer,
  storagePath: string | null
): Promise<ExtractedAttachment> {
  const extension = filename.includes(".") ? filename.split(".").pop()?.toLowerCase() ?? null : null;

  try {
    if (mimeType === "application/pdf" || extension === "pdf") {
      const parsed = await pdfParse(buffer).catch(() => null);
      const text = parsed?.text ? normalizeText(parsed.text) : fallbackPdfText(buffer);

      return {
        filename,
        mimeType,
        extension,
        sizeBytes: buffer.byteLength,
        storagePath,
        extractedText: text || null,
        extractionStatus: text ? "SUCCEEDED" : "FAILED",
        extractionError: text ? null : "Failed to extract attachment text"
      };
    }

    if (
      mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      extension === "docx"
    ) {
      const result = await mammoth.extractRawText({ buffer });

      return {
        filename,
        mimeType,
        extension,
        sizeBytes: buffer.byteLength,
        storagePath,
        extractedText: normalizeText(result.value),
        extractionStatus: "SUCCEEDED",
        extractionError: null
      };
    }

    if (
      mimeType === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      extension === "xlsx"
    ) {
      const workbook = XLSX.read(buffer, { type: "buffer" });
      const extracted = workbook.SheetNames.map((sheetName) =>
        XLSX.utils.sheet_to_csv(workbook.Sheets[sheetName], { blankrows: false })
      ).join("\n");

      return {
        filename,
        mimeType,
        extension,
        sizeBytes: buffer.byteLength,
        storagePath,
        extractedText: normalizeText(extracted),
        extractionStatus: "SUCCEEDED",
        extractionError: null
      };
    }

    if (mimeType === "application/haansofthwpx" || extension === "hwpx") {
      return {
        filename,
        mimeType,
        extension,
        sizeBytes: buffer.byteLength,
        storagePath,
        extractedText: null,
        extractionStatus: "UNSUPPORTED",
        extractionError: "HWPX extraction is not enabled in the MVP build."
      };
    }

    return {
      filename,
      mimeType,
      extension,
      sizeBytes: buffer.byteLength,
      storagePath,
      extractedText: null,
      extractionStatus: "UNSUPPORTED",
      extractionError: "Unsupported attachment format"
    };
  } catch (error) {
    return {
      filename,
      mimeType,
      extension,
      sizeBytes: buffer.byteLength,
      storagePath,
      extractedText: null,
      extractionStatus: "FAILED",
      extractionError: error instanceof Error ? error.message : "Failed to extract attachment text"
    };
  }
}
