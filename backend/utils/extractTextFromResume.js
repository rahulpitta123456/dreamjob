// backend/utils/extractTextFromResume.js  (or .mjs)

export default async function extractTextFromResume(buffer, mimetype) {
  try {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) return "";

    const type = (mimetype || "").toLowerCase();

    // === PDF: Use pdf-parse from CDN ===
    if (type === "application/pdf") {
      const { default: pdf } = await import("https://cdn.jsdelivr.net/npm/pdf-parse@1.1.1/lib/pdf-parse.mjs");
      const data = await pdf(buffer);
      console.log(`[PDF] ${data.numpages} pages, ${data.text.length} chars`);
      return data.text.trim();
    }

    // === DOCX: Use mammoth from CDN ===
    if (type.includes("word") || type.includes("officedocument")) {
      const { default: mammoth } = await import("https://cdn.jsdelivr.net/npm/mammoth@1.6.0/mammoth.browser.min.js");

      // Convert Node.js Buffer → ArrayBuffer
      const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);

      const result = await mammoth.extractRawText({ arrayBuffer });
      console.log(`[DOCX] ${result.value.length} chars`);
      return result.value.trim();
    }

    return "";
  } catch (err) {
    console.error("Resume parsing failed:", err.message);
    return "";
  }
}