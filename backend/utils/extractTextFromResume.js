// backend/utils/extractTextFromResume.js
import fs from "fs";
import path from "path";
import mammoth from "mammoth";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");  // Use require() for CommonJS module

/**
 * Extract plain text from PDF or DOCX resume
 * @param {string} filePath - Absolute path to uploaded file
 * @returns {Promise<string>} - Extracted text
 */
const extractTextFromResume = async (filePath) => {
  try {
    console.log("Reading file:", filePath);

    if (!fs.existsSync(filePath)) {
      throw new Error("File not found");
    }

    const ext = path.extname(filePath).toLowerCase();

    // === PDF: Use pdf-parse (via require) ===
    if (ext === ".pdf") {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdf(dataBuffer);
      const text = data.text.trim();
      console.log(`PDF extracted: ${data.numpages} page(s), ${text.length} chars`);
      return text;
    }

    // === DOCX: Use mammoth ===
    if (ext === ".docx") {
      const result = await mammoth.extractRawText({ path: filePath });
      const text = result.value.trim();
      console.log(`DOCX extracted: ${text.length} chars`);
      return text;
    }

    throw new Error("Only .pdf and .docx files are supported");

  } catch (err) {
    console.error("Extraction failed:", err.message);
    return "";
  }
};

export default extractTextFromResume;