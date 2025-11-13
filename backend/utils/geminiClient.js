// utils/geminiClient.js
import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

export const runGeminiPrompt = async (prompt) => {
  if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY missing");

  try {
    const res = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 3024, // INCREASED TO 1024
          responseMimeType: "application/json",
          // DISABLE THINKING
          stopSequences: [],
          // Prevent internal reasoning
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
      console.log("Gemini AI success:", text);
      return text;
    } else {
      console.warn("Gemini returned NO content. Response:", JSON.stringify(res.data));
      return "";
    }
  } catch (err) {
    console.error("Gemini API Error:", err.response?.data || err.message);
    return "";
  }
};