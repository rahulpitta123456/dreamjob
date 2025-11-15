// backend/utils/extractTextFromResume.mjs

/**
 * Extract text from PDF/DOCX using CDN (no npm install needed)
 * Works on Vercel, Netlify, Cloudflare, etc.
 */
const extractTextFromResume = async (buffer, mimetype) => {
  try {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) return "";

    const type = mimetype?.toLowerCase();

    // ==================== PDF via CDN ====================
    if (type === "application/pdf") {
      // Load pdf-parse from CDN
      const { default: pdfParse } = await import(
        "https://cdn.jsdelivr.net/npm/pdf-parse@1.1.1/lib/pdf-parse.mjs"
      );

      const data = await pdfParse(buffer);
      console.log(`[PDF] ${data.numpages} pages, ${data.text.length} chars`);
      return data.text.trim();
    }

    // ==================== DOCX via CDN ====================
    if (type.includes("word") || type.includes("officedocument")) {
      // Load mammoth browser version from CDN
      const { default: mammoth } = await import(
        "https://cdn.jsdelivr.net/npm/mammoth@1.6.0/mammoth.browser.min.js"
      );

      const arrayBuffer = buffer.buffer.slice(
        buffer.byteOffset,
        buffer.byteOffset + buffer.byteLength
      );

      const result = await mammoth.extractRawText({ arrayBuffer });
      console.log(`[DOCX] ${result.value.length} chars`);
      return result.value.trim();
    }

    return "";
  } catch (err) {
    console.error("CDN Text extraction failed:", err.message);
    return "";
  }
};

export default extractTextFromResume;