// backend/utils/extractTextFromResume.js
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";

/**
 * Extract text from PDF or DOCX buffer
 * @param {Buffer} buffer
 * @param {string} mimetype
 * @returns {Promise<string>}
 */
const extractTextFromResume = async (buffer, mimetype) => {
  try {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
      throw new Error("Invalid or empty file buffer");
    }

    // --- PDF (v2 API) ---
    if (mimetype === "application/pdf") {
      const parser = new PDFParse({ buffer });
      const result = await parser.getText();
      const text = result.text.trim();
      console.log(`PDF extracted: ${result.numPages} pages, ${text.length} chars`);
      return text;
    }

    // --- DOCX ---
    if (mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
      const result = await mammoth.extractRawText({ buffer });
      const text = result.value.trim();
      console.log(`DOCX extracted: ${text.length} chars`);
      return text;
    }

    // --- Unsupported ---
    throw new Error("Unsupported file type");
  } catch (err) {
    console.error("Text extraction failed:", err.message);
    return "";
  }
};

export default extractTextFromResume;