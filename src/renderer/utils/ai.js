import { GoogleGenerativeAI } from "@google/generative-ai";
import Groq from "groq-sdk";

export async function generateWithAI(prompt, settings) {
  const { geminiKey, groqKey } = settings;

  if (geminiKey) {
    try {
      const genAI = new GoogleGenerativeAI(geminiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-pro" });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error("Gemini failed, trying Groq fallback...", error);
    }
  }

  if (groqKey) {
    try {
      const groq = new Groq({ apiKey: groqKey, dangerouslyAllowBrowser: true });
      const chatCompletion = await groq.chat.completions.create({
        messages: [{ role: "user", content: prompt }],
        model: "llama3-70b-8192",
      });
      return chatCompletion.choices[0]?.message?.content || "";
    } catch (error) {
      console.error("Groq also failed:", error);
      throw new Error("Both AI services failed. Check your API keys and connection.");
    }
  }

  throw new Error("No API keys configured. Please go to settings.");
}
