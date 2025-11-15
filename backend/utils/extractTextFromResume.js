// backend/utils/extractTextFromResume.js
import mammoth from "mammoth";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.js";

// Set worker source (Node.js compatible, no network fetch)
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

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

    // --- PDF (text-only, no rendering) ---
    if (mimetype === "application/pdf") {
      // Load document (disable font/image fetching to avoid DOM)
      const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(buffer),
        // Disable worker if issues (fallback to main thread)
        disableWorker: false,
        // No image/font callbacks → text-only
        cMapUrl: undefined,
        cMapPacked: false,
        verbosity: 0, // Suppress warnings
      });

      const pdf = await loadingTask.promise;
      let fullText = "";

      // Extract text from all pages
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item) => item.str)
          .join(" ");
        fullText += pageText + "\n";
      }

      const text = fullText.trim();
      console.log(`PDF extracted: ${pdf.numPages} pages, ${text.length} chars`);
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