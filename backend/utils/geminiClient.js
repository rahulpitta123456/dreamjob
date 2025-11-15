// utils/geminiClient.js
import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

export const runGeminiPrompt = async (prompt) => {
  if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY missing");

  const models = [
    "gemini-2.5-flash-preview-05-20", // Stable, lighter load
    "gemini-2.0-flash", // Fallback if 1.5 is down
  ];

  for (let attempt = 1; attempt <= 3; attempt++) {
    for (const model of models) {
      try {
        console.log(`Gemini attempt ${attempt}/${3} with model ${model}`);
        const res = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
          {
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.1, // Low for consistency
              maxOutputTokens: 3024, // Reduced for speed
              candidateCount: 1,
            },
            safetySettings: [
              { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
            ],
          },
          { headers: { "Content-Type": "application/json" } }
        );

        const text = res.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

        if (text) {
          console.log("Gemini success:", text.substring(0, 100) + "...");
          return text;
        } else {
          console.warn("Empty response from", model);
        }
      } catch (err) {
        const error = err.response?.data || err.message;
        console.error(`Gemini error on ${model}:`, error);
        if (error.code === 503 || error.status === "UNAVAILABLE") {
          // Retry on overload
          if (attempt < 3) {
            console.log(`Overload detected. Waiting ${attempt * 2}s...`);
            await new Promise(resolve => setTimeout(resolve, attempt * 2000));
          }
        } else {
          // Non-retryable error (e.g., 400)
          return "";
        }
      }
    }
  }

  console.error("All Gemini attempts failed");
  return ""; // Fallback empty
};