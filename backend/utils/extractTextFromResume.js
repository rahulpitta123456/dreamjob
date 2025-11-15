// backend/utils/extractTextFromResume.js
import mammoth from "mammoth";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.js";

// Use CDN worker (Vercel allows it)
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`;

/**
 * Extract text from PDF or DOCX
 */
const extractTextFromResume = async (buffer, mimetype) => {
  try {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
      throw new Error("Empty file");
    }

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

      console.log(`PDF: ${pdf.numPages} pages, ${text.length} chars`);
      return text.trim();
    }

    // DOCX
    if (mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
      const result = await mammoth.extractRawText({ buffer });
      console.log(`DOCX: ${result.value.length} chars`);
      return result.value.trim();
    }

    throw new Error("Unsupported file");
  } catch (err) {
    console.error("Extract failed:", err.message);
    return "";
  }
};

export default extractTextFromResume;