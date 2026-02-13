import { GoogleGenAI } from "@google/genai";

// Initialize Gemini Client
// Note: process.env.API_KEY is guaranteed to be available in this environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSmartLabel = async (url: string): Promise<string> => {
  try {
    const model = 'gemini-3-flash-preview';
    const prompt = `
      Analyze the following URL and generate a very short, punchy label (max 3-4 words) suitable for a QR code caption.
      It should describe the destination or content type.
      Examples: "Spotify Playlist", "Google Doc", "Zoom Meeting", "Portfolio Site".
      
      URL: ${url}
      
      Return ONLY the label text.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    const text = response.text?.trim();
    return text || 'Web Link';
  } catch (error) {
    console.error("Gemini labeling failed:", error);
    return 'Web Link';
  }
};
