// backend/utils/extractTextFromResume.mjs   ← NOTE THE .mjs EXTENSION
export default async function extractTextFromResume(buffer, mimetype) {
  // ---------- DEBUG ----------
  console.log("extractTextFromResume called →", {
    bufferBytes: buffer?.length,
    mimetype,
    isBuffer: Buffer.isBuffer(buffer),
  });

  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    console.warn("Empty or invalid buffer");
    return "";
  }

  const type = (mimetype || "").toLowerCase();

  try {
    // ---------- PDF ----------
    if (type === "application/pdf") {
      const { default: pdfParse } = await import(
        "https://cdn.jsdelivr.net/npm/pdf-parse@1.1.1/lib/pdf-parse.mjs"
      );
      const data = await pdfParse(buffer);          // <-- data is an object
      console.log(`PDF parsed → ${data.numpages} pages, ${data.text.length} chars`);
      return data.text.trim();                       // <-- return data.text
    }

    // ---------- DOCX ----------
    if (type.includes("word") || type.includes("officedocument")) {
      const { default: mammoth } = await import(
        "https://cdn.jsdelivr.net/npm/mammoth@1.6.0/mammoth.browser.min.js"
      );

      const arrayBuffer = buffer.buffer.slice(
        buffer.byteOffset,
        buffer.byteOffset + buffer.byteLength
      );

      const result = await mammoth.extractRawText({ arrayBuffer });
      console.log(`DOCX parsed → ${result.value.length} chars`);
      return result.value.trim();
    }
  } catch (err) {
    console.error("Resume parsing error:", err.message);
    return "";
  }

  return "";
}