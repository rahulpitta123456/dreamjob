import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

export const runGeminiPrompt = async (prompt) => {
  if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY missing in .env");

  try {
    const res = await axios.post(
      "https://generativelanguage.googleapis.com/v1beta/models/text-bison-001:generate",
      {
        prompt: { text: prompt },
        temperature: 0.7,
        maxOutputTokens: 500
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GEMINI_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    return res.data?.candidates?.[0]?.content?.[0]?.text || "";
  } catch (err) {
    console.error("⚠️ AI analysis failed:", err.response?.data || err.message);
    return "";
  }
};
