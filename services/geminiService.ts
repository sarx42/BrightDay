import { GoogleGenAI } from "@google/genai";
import { DailyEntry } from '../types';

const getClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({ apiKey });
};

// Used for the "Cheer Me Up" button
export const generateAICheer = async (context: string): Promise<string> => {
  const client = getClient();
  if (!client) {
    return "You are doing great, even when it feels tough. Keep going.";
  }

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a warm, gentle, and supportive friend. The user needs a little boost. Context: ${context}. Keep it short (under 20 words), warm, and encouraging.`,
    });
    return response.text || "Sending you positive vibes!";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Remember to be kind to yourself today.";
  }
};

// Used for Smart Reflection (Low Moods)
export const generateReflectionPrompt = async (mood: string): Promise<string> => {
    const client = getClient();
    // Fallback reflection questions if AI fails or no key
    const fallbacks: Record<string, string> = {
        'tired': "What is one small way you can rest your body tonight?",
        'sad': "Who is one person you could text just to say hello?",
        'down': "What is your favorite comfort movie or song?",
        'default': "What is one good thing that happened today, no matter how small?"
    };

    if (!client) return fallbacks[mood] || fallbacks['default'];

    try {
        const response = await client.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `The user is feeling "${mood}". Ask a gentle, very short (1 sentence) self-care reflection question to help them cope. Do not give advice, just ask a question.`,
        });
        return response.text || fallbacks['default'];
    } catch (e) {
        return fallbacks['default'];
    }
}

// Used for Insights summary
export const generateWeeklyInsight = async (entries: DailyEntry[]): Promise<string> => {
    const client = getClient();
    if (!client) return "Consistency is key. You're doing great.";

    const historySummary = entries.map(e => 
        `${e.date}: ${e.status}`
    ).join('\n');

    const prompt = `
        You are a supportive wellness coach.
        Analyze the user's last 7 days of habits:
        ${historySummary}
        
        Give a 1-sentence summary of their week. 
        If they did well, celebrate it warmly.
        If they struggled, offer gentle reassurance.
        Avoid robotic language. Be human and kind.
    `;

    try {
        const response = await client.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text || "Every day is a chance to grow.";
    } catch (error) {
        return "You are building a better you, day by day.";
    }
};