import fs from "fs";
import path from "path";
import mammoth from "mammoth";

const extractTextFromResume = async (filePath) => {
  try {
    const ext = path.extname(filePath).toLowerCase();

    if (ext === ".pdf") {
      const pdfParse = (await import("pdf-parse")).default || (await import("pdf-parse"));
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      return data.text || "";
    }

    if (ext === ".docx") {
      const data = await mammoth.extractRawText({ path: filePath });
      return data.value || "";
    }

    throw new Error("Unsupported file type. Please upload PDF or DOCX.");
  } catch (error) {
    console.error("❌ Error extracting resume text:", error.message);
    return "";
  }
};

export default extractTextFromResume;
