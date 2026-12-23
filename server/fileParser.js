/**
 * Server-side in-memory resume parser for PDF, DOCX, TXT, PNG, and JPG/JPEG.
 * Validates extension, MIME type, magic bytes, and size limits before parsing.
 * No uploaded files are written to disk or sent to external AI APIs during parsing.
 */

import os from "os";
import path from "path";
import mammoth from "mammoth";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import { createWorker } from "tesseract.js";

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB
export const MAX_PDF_PAGES = 25;
const DEFAULT_OCR_TIMEOUT_MS = 45000;

export const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".docx",
  ".txt",
  ".png",
  ".jpg",
  ".jpeg"
]);

const MIME_BY_EXT = {
  ".pdf": ["application/pdf", "application/x-pdf", "application/octet-stream"],
  ".docx": [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/x-zip-compressed",
    "application/zip",
    "application/octet-stream"
  ],
  ".txt": ["text/plain", "text/x-plain", "application/octet-stream"],
  ".png": ["image/png", "image/x-png", "application/octet-stream"],
  ".jpg": ["image/jpeg", "image/jpg", "image/pjpeg", "application/octet-stream"],
  ".jpeg": ["image/jpeg", "image/jpg", "image/pjpeg", "application/octet-stream"]
};

export class FileParseError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.name = "FileParseError";
    this.code = code;
    this.status = status;
  }
}

export function detectMagicFormat(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) return null;

  // PDF: %PDF-
  if (buffer.length >= 5 && buffer.subarray(0, 5).toString("ascii") === "%PDF-") {
    return "pdf";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "png";
  }

  // JPEG: FF D8 FF
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpg";
  }

  // ZIP/DOCX: PK 03 04
  if (
    buffer.length >= 4 &&
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    (buffer[2] === 0x03 || buffer[2] === 0x05 || buffer[2] === 0x07) &&
    (buffer[3] === 0x04 || buffer[3] === 0x06 || buffer[3] === 0x08)
  ) {
    return "docx";
  }

  return "unknown";
}

function isLikelyPlainText(buffer) {
  // Reject binary payloads containing NUL bytes
  const sample = buffer.subarray(0, Math.min(buffer.length, 4096));
  for (let i = 0; i < sample.length; i++) {
    if (sample[i] === 0x00) return false;
  }
  return true;
}

async function defaultPdfExtractor(buffer) {
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(buffer),
    useSystemFonts: true,
    disableFontFace: true,
    isEvalSupported: false,
    verbosity: 0
  });

  const pdfDoc = await loadingTask.promise;
  try {
    const pageCount = Math.min(pdfDoc.numPages, MAX_PDF_PAGES);
    const pages = [];

    for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();
      const lines = textContent.items
        .map(item => (item && typeof item.str === "string" ? item.str : ""))
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (lines) pages.push(lines);
    }

    return {
      text: pages.join("\n\n"),
      pageCount: pdfDoc.numPages,
      truncated: pdfDoc.numPages > MAX_PDF_PAGES
    };
  } finally {
    if (typeof loadingTask?.destroy === "function") {
      await loadingTask.destroy();
    } else if (typeof pdfDoc?.destroy === "function") {
      await pdfDoc.destroy();
    }
  }
}

async function defaultDocxExtractor(buffer) {
  const result = await mammoth.extractRawText({ buffer });
  return {
    text: typeof result?.value === "string" ? result.value : ""
  };
}

async function defaultOcrExtractor(buffer) {
  let worker = null;
  let timer = null;
  let workerError = null;

  try {
    const ocrTask = (async () => {
      worker = await createWorker("eng", 1, {
        cachePath: os.tmpdir(),
        logger: () => {},
        errorHandler: (err) => {
          workerError = err instanceof Error ? err : new Error(String(err || "OCR worker error"));
        }
      });
      const result = await worker.recognize(Buffer.from(buffer));
      if (workerError) {
        throw workerError;
      }
      return {
        text: typeof result?.data?.text === "string" ? result.data.text : ""
      };
    })();

    const timeoutPromise = new Promise((_, reject) => {
      timer = setTimeout(() => {
        const err = new Error("OCR timed out");
        err.name = "AbortError";
        reject(err);
      }, DEFAULT_OCR_TIMEOUT_MS);
    });

    ocrTask.catch(() => {});
    return await Promise.race([ocrTask, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
    if (worker) {
      try {
        await worker.terminate();
      } catch {
        // Worker may already have exited on a corrupt image
      }
    }
  }
}

export function validateUploadMetadata(file) {
  if (!file || !Buffer.isBuffer(file.buffer)) {
    throw new FileParseError("NO_FILE", "No file was uploaded.", 400);
  }

  if (file.buffer.length === 0) {
    throw new FileParseError("EMPTY_FILE", "The uploaded file is empty.", 400);
  }

  if (file.buffer.length > MAX_UPLOAD_BYTES) {
    throw new FileParseError(
      "FILE_TOO_LARGE",
      `File exceeds the maximum size limit of ${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB.`,
      413
    );
  }

  const originalName = typeof file.originalname === "string" ? path.basename(file.originalname) : "";
  const ext = path.extname(originalName).toLowerCase();

  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new FileParseError(
      "UNSUPPORTED_TYPE",
      "Unsupported file type. Please upload a PDF, DOCX, TXT, PNG, or JPG file.",
      415
    );
  }

  const mime = typeof file.mimetype === "string" ? file.mimetype.toLowerCase().split(";")[0].trim() : "";
  if (mime && MIME_BY_EXT[ext] && !MIME_BY_EXT[ext].includes(mime)) {
    throw new FileParseError(
      "MIME_MISMATCH",
      `File MIME type (${mime}) does not match the ${ext.toUpperCase()} extension.`,
      415
    );
  }

  return { ext, mime, originalName };
}

/**
 * Validate and extract text from an uploaded resume file in memory.
 */
export async function parseUploadedFile(file, deps = {}) {
  const { ext, originalName } = validateUploadMetadata(file);
  const buffer = file.buffer;
  const magic = detectMagicFormat(buffer);

  const pdfExtractor = deps.pdfExtractor || defaultPdfExtractor;
  const docxExtractor = deps.docxExtractor || defaultDocxExtractor;
  const ocrExtractor = deps.ocrExtractor || defaultOcrExtractor;

  let extractedText = "";
  let fileType = ext.slice(1).toUpperCase();
  let pageCount = null;
  let warning = "";

  try {
    if (ext === ".txt") {
      if (!isLikelyPlainText(buffer)) {
        throw new FileParseError(
          "CORRUPTED_FILE",
          "The TXT file appears to contain binary data rather than plain text.",
          400
        );
      }
      extractedText = buffer.toString("utf8");
    } else if (ext === ".pdf") {
      if (magic !== "pdf") {
        throw new FileParseError(
          "CORRUPTED_FILE",
          "This file does not have a valid PDF signature. It may be renamed or corrupted.",
          400
        );
      }
      const res = await pdfExtractor(buffer);
      extractedText = res.text || "";
      pageCount = res.pageCount ?? null;
      if (res.truncated) {
        warning = `Only the first ${MAX_PDF_PAGES} pages were processed.`;
      }
    } else if (ext === ".docx") {
      if (magic !== "docx") {
        throw new FileParseError(
          "CORRUPTED_FILE",
          "This file is not a valid DOCX archive. It may be renamed or corrupted.",
          400
        );
      }
      const res = await docxExtractor(buffer);
      extractedText = res.text || "";
    } else if (ext === ".png" || ext === ".jpg" || ext === ".jpeg") {
      const expected = ext === ".png" ? "png" : "jpg";
      if (magic !== expected) {
        throw new FileParseError(
          "CORRUPTED_FILE",
          `This file does not have a valid ${expected.toUpperCase()} image header. It may be renamed or corrupted.`,
          400
        );
      }
      fileType = expected.toUpperCase();
      const res = await ocrExtractor(buffer);
      extractedText = res.text || "";
    }
  } catch (err) {
    if (err instanceof FileParseError) throw err;
    throw new FileParseError(
      "PARSE_FAILED",
      `Could not parse ${fileType} file (${originalName}). The file may be encrypted, corrupted, or malformed.`,
      422
    );
  }

  const normalizedText = extractedText
    .replace(/\u0000/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!normalizedText) {
    throw new FileParseError(
      "NO_TEXT_EXTRACTED",
      ext === ".pdf"
        ? "No selectable text was found in this PDF. Scanned PDFs may need to be exported as PNG/JPG for OCR."
        : `No readable text could be extracted from this ${fileType} file.`,
      422
    );
  }

  return {
    text: normalizedText,
    fileType,
    charCount: normalizedText.length,
    pageCount,
    warning,
    processing: "local-server"
  };
}
