// utils/gemini.js
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Analyze resume text and return a compatibility score (0–100)
 * @param {string} resumeText - Extracted text from resume
 * @param {string[]} jobSkills - Job required skills
 */
export const analyzeResume = async (resumeText, jobSkills = []) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
You are an AI resume evaluator. Compare the following resume content with the required job skills.

Resume Content:
${resumeText}

Required Skills:
${jobSkills.join(", ")}

Give a score (0–100) for how well the resume matches the job.
Respond only with a single integer number.
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const score = parseInt(text.match(/\d+/)?.[0] || "0", 10);

    return Math.min(Math.max(score, 0), 100);
  } catch (err) {
    console.error("Error analyzing resume with Gemini:", err.message);
    return 0;
  }
};
