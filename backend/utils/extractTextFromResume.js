// backend/utils/extractTextFromResume.js
import mammoth from "mammoth";
import * as pdfjsLib from "pdfjs-dist";

// CORRECT: Use main entry, not /legacy/build/pdf.js
// pdfjs-dist automatically provides ESM-compatible version

// Set worker via CDN (works locally + Vercel)
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`;

/**
 * Extract text from PDF or DOCX
 */
const extractTextFromResume = async (buffer, mimetype) => {
  try {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) return "";

    // PDF
    if (mimetype === "application/pdf") {
      const loadingTask = pdfjsLib.getDocument({ data: buffer });
      const pdf = await loadingTask.promise;
      let text = "";

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        text += content.items.map(item => item.str).join(" ") + "\n";
      }

      console.log(`PDF extracted: ${pdf.numPages} pages, ${text.length} chars`);
      return text.trim();
    }

    // DOCX
    if (mimetype.includes("word")) {
      const result = await mammoth.extractRawText({ buffer });
      console.log(`DOCX extracted: ${result.value.length} chars`);
      return result.value.trim();
    }

    return "";
  } catch (err) {
    console.error("Text extraction failed:", err.message);
    return "";
  }
};

export default extractTextFromResume;