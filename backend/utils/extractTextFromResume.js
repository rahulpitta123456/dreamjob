// backend/utils/extractTextFromResume.mjs  (or .js)

import mammoth from "mammoth";
import pdfParse from "pdf-parse";

/**
 * Extract text from PDF or DOCX resume
 * @param {Buffer} buffer
 * @param {string} mimetype
 * @returns {Promise<string>}
 */
const extractTextFromResume = async (buffer, mimetype) => {
  try {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) return "";

    const type = mimetype?.toLowerCase();

    // PDF
    if (type === "application/pdf") {
      const data = await pdfParse(buffer);
      console.log(`[PDF] ${data.numpages} pages, ${data.text.length} chars`);
      return data.text.trim();
    }

    // DOCX
    if (type.includes("word") || type.includes("officedocument")) {
      const result = await mammoth.extractRawText({ buffer });
      console.log(`[DOCX] ${result.value.length} chars`);
      return result.value.trim();
    }

    return "";
  } catch (err) {
    console.error("Text extraction failed:", err.message);
    return "";
  }
};

export default extractTextFromResume;