// utils/extractTextFromResume.js
import fs from "fs";
import path from "path";
import mammoth from "mammoth";
import { createRequire } from "module";

const require = createRequire(import.meta.url);

const extractTextFromResume = async (filePath) => {
  try {
    console.log("Reading file:", filePath);

    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }

    const ext = path.extname(filePath).toLowerCase();

    if (ext === ".pdf") {
      // USE require() — WORKS 100% IN ESM
      const pdfjsLib = require("pdfjs-dist/legacy/build/pdf.js");
      const { getDocument, GlobalWorkerOptions } = pdfjsLib;

      // Set worker path using require.resolve
      GlobalWorkerOptions.workerSrc = require.resolve("pdfjs-dist/legacy/build/pdf.worker.js");

      const data = new Uint8Array(fs.readFileSync(filePath));
      const pdf = await getDocument({ data }).promise;
      let text = "";

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        content.items.forEach((item) => {
          text += item.str + " ";
        });
      }

      return text.trim();
    }

    if (ext === ".docx") {
      const result = await mammoth.extractRawText({ path: filePath });
      return result.value.trim();
    }

    throw new Error("Unsupported file type");
  } catch (err) {
    console.error("Text extraction failed:", err.message);
    return "";
  }
};

export default extractTextFromResume;