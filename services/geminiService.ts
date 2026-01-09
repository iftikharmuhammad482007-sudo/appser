
import { GoogleGenAI, Type } from "@google/genai";

/**
 * Utility for exponential backoff retries.
 * Retries on 429 (Too Many Requests) and 5xx (Server Errors).
 */
async function withRetry<T>(fn: () => Promise<T>, maxRetries = 4): Promise<T> {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      const status = error?.status || (error as any)?.error?.code || (error as any)?.code;
      const message = error?.message || "";
      
      // Retry on 429 or 5xx errors
      if (status === 429 || (status >= 500 && status <= 599) || message.includes("quota")) {
        // Longer wait for 429s (Rate Limits) to let the bucket refill
        const baseWait = (status === 429 || message.includes("quota")) ? 5000 : 1500;
        const waitTime = Math.pow(2, i) * baseWait + Math.random() * 1000;
        
        console.warn(`Planet OS Core: API error ${status}. Retrying in ${Math.round(waitTime)}ms... (Attempt ${i + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

export const generateAppCode = async (prompt: string, currentCode?: string) => {
  // Instantiate GoogleGenAI inside the call to ensure we use the most recent process.env.API_KEY
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = 'gemini-3-pro-preview';
  
  const systemInstruction = `
    You are 'Apper', the core AI of Planet OS. 
    Your mission is to manifest high-performance, beautiful, single-file HTML5 applications.
    
    Guidelines:
    1. Output MUST be a standalone HTML5 file with all CSS and JS included.
    2. Use Tailwind CSS (CDN) for all styling.
    3. Use Lucide or FontAwesome (CDN) for icons.
    4. Ensure responsive design and high-end UI/UX (cosmic/dark theme preferred unless specified).
    5. If modifying existing code, maintain all functionality while applying requested changes.
    6. Always return valid JSON.
  `;

  const contents = currentCode 
    ? `Current Code Context:\n${currentCode}\n\nUser Change Request: ${prompt}`
    : `Manifest a new application from this vision: ${prompt}`;

  return withRetry(async () => {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [{ parts: [{ text: contents }] }],
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "A creative title for the manifestation" },
              htmlCode: { type: Type.STRING, description: "The complete HTML5 source code" },
              explanation: { type: Type.STRING, description: "Technical summary of what was built" },
              logs: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "3-4 technical steps performed during construction"
              }
            },
            required: ["title", "htmlCode", "logs"]
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("Manifestation failed: Neural core returned empty signal.");
      
      return JSON.parse(text);
    } catch (error: any) {
      const status = error?.status || (error as any)?.error?.code || (error as any)?.code;
      const message = error?.message || "";
      
      // Categorize rate limits and quota issues specifically for the UI
      if (status === 429 || message.toLowerCase().includes("quota") || message.includes("RESOURCE_EXHAUSTED")) {
        throw new Error("QUOTA_EXHAUSTED");
      }
      
      // Categorize missing key/auth errors
      if (message.includes("Requested entity was not found.") || status === 401 || status === 403) {
        throw new Error("AUTH_REQUIRED");
      }
      
      console.error("Planet OS Core Error:", error);
      throw error;
    }
  });
};
