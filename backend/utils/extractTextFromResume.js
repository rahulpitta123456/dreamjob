/**
 * extractTextFromResume.mjs
 * 
 * Extracts plain text from PDF and DOCX resume files.
 * Works perfectly on Vercel Serverless Functions.
 * 
 * Dependencies:
 *   - pdf-parse  → for PDF text extraction (pure JS, no workers needed)
 *   - mammoth   → for DOCX text extraction
 * 
 * Install with:
 *   npm install pdf-parse mammoth
 */

import mammoth from "mammoth";
import pdfParse from "pdf-parse";

/**
 * Extract text from a resume buffer (PDF or DOCX)
 * @param {Buffer} buffer - File buffer from upload
 * @param {string} mimetype - MIME type of the file
 * @returns {Promise<string>} Extracted plain text
 */
const extractTextFromResume = async (buffer, mimetype) => {
  try {
    // Validate input
    if (!Buffer.isBuffer(buffer)) {
      throw new Error("Input must be a Buffer");
    }
    if (buffer.length === 0) {
      console.warn("Empty file buffer received");
      return "";
    }

    // Normalize mimetype
    const type = mimetype?.toLowerCase();

    // ===========================
    // PDF Handling
    // ===========================
    if (type === "application/pdf") {
      const data = await pdfParse(buffer);

      console.log(
        `[PDF] Parsed ${data.numpages} page(s), ${data.text.length} character(s)`
      );

      return data.text.trim();
    }

    // ===========================
    // DOCX Handling
    // ===========================
    if (
      type.includes("word") ||
      type.includes("officedocument") ||
      type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      const result = await mammoth.extractRawText({ buffer });

      console.log(`[DOCX] Extracted ${result.value.length} character(s)`);

      // Optional: Log warnings from mammoth (e.g. images, complex tables)
      if (result.messages.length > 0) {
        console.warn("Mammoth warnings:", result.messages);
      }

      return result.value.trim();
    }

    // ===========================
    // Unsupported Format
    // ===========================
    console.warn(`Unsupported mimetype: ${mimetype}`);
    return "";

  } catch (error) {
    console.error("Text extraction failed:", error.message);
    throw error; // Let caller handle or log
  }
};

export default extractTextFromResume;