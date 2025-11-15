// backend/utils/extractTextFromResume.mjs
import mammoth from "mammoth";
import * as pdfjsLib from "pdfjs-dist";

// Use CDN worker (works on Vercel)
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

/**
 * Extract text from PDF or DOCX buffer
 * @param {Buffer} buffer
 * @param {string} mimetype
 * @returns {Promise<string>}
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

      console.log(`[PDF] ${pdf.numPages} pages, ${text.length} chars`);
      return text.trim();
    }

    // DOCX
    if (mimetype.includes("word") || mimetype.includes("officedocument")) {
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