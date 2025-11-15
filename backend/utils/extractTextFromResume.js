// backend/utils/extractTextFromResume.js
import fs from "fs";
import path from "path";
import mammoth from "mammoth";
import { fileURLToPath } from "url";

// Import pdfjs-dist main lib
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";

// Resolve worker path manually (no ?url)
const workerPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs"
);

// Set worker as file URL
pdfjsLib.GlobalWorkerOptions.workerSrc = `file://${workerPath}`;

const extractTextFromResume = async (filePath) => {
  try {
    console.log("Reading file:", filePath);

    if (!fs.existsSync(filePath)) {
      throw new Error("File not found");
    }

    const ext = path.extname(filePath).toLowerCase();

    // === PDF: Extract text directly ===
    if (ext === ".pdf") {
      const data = new Uint8Array(fs.readFileSync(filePath));
      const pdf = await pdfjsLib.getDocument({ data }).promise;
      let text = "";

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        content.items.forEach(item => {
          text += item.str + " ";
        });
      }

      const result = text.trim();
      console.log(`PDF extracted: ${pdf.numPages} page(s), ${result.length} chars`);
      return result;
    }

    // === DOCX: Extract using mammoth ===
    if (ext === ".docx") {
      const result = await mammoth.extractRawText({ path: filePath });
      const text = result.value.trim();
      console.log(`DOCX extracted: ${text.length} chars`);
      return text;
    }

    throw new Error("Only .pdf and .docx supported");

  } catch (err) {
    console.error("Extraction failed:", err.message);
    return "";
  }
};

export default extractTextFromResume;