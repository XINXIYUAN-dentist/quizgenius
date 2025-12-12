import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { Flashcard, ChatMessage, Sender } from "../types";

const API_KEY = process.env.API_KEY || '';

// Initialize Gemini Client
// We use a singleton pattern factory to ensure we pick up the key if it's set later or via env
const getAIClient = () => {
  if (!API_KEY) {
    console.warn("API_KEY is not set in process.env");
    return null;
  }
  return new GoogleGenAI({ apiKey: API_KEY });
};

export const createChatSession = (currentCard?: Flashcard): Chat | null => {
  const ai = getAIClient();
  if (!ai) return null;

  const contextPrompt = currentCard 
    ? `Current context: The user is studying a flashcard with Term: "${currentCard.term}" and Definition: "${currentCard.definition}".`
    : `The user is currently in the dashboard view.`;

  const systemInstruction = `You are an expert English language tutor designed to help students learn effectively. 
  You are integrated into a flashcard app similar to Quizlet.
  
  Your goals:
  1. Help explain vocabulary, grammar, and nuances between English and Chinese.
  2. Provide example sentences when asked.
  3. Quiz the user if they request it.
  4. Be encouraging, concise, and helpful.
  
  ${contextPrompt}
  
  If the user asks about the current card, provide specific etymology, usage examples, or synonyms.
  If the user speaks Chinese, reply in helpful Chinese/English mix for clarity.
  `;

  return ai.chats.create({
    model: 'gemini-3-pro-preview', // Using the advanced model as requested
    config: {
      systemInstruction: systemInstruction,
      temperature: 0.7,
    },
  });
};

export const sendMessageToGemini = async (
  chat: Chat, 
  message: string,
  onStream: (text: string) => void
): Promise<string> => {
  try {
    const result = await chat.sendMessageStream({ message });
    
    let fullText = '';
    for await (const chunk of result) {
        const c = chunk as GenerateContentResponse;
        if (c.text) {
            fullText += c.text;
            onStream(fullText);
        }
    }
    return fullText;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

/**
 * Quick analysis for a single card to generate an example sentence automatically
 */
export const generateExampleSentence = async (term: string): Promise<string> => {
    const ai = getAIClient();
    if (!ai) return "";

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: `Generate a single, short, clear English example sentence for the term: "${term}". Do not include the definition, just the sentence.`,
        });
        return response.text?.trim() || "";
    } catch (e) {
        return "";
    }
}
