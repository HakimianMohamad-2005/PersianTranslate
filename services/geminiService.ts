
import { GoogleGenAI } from "@google/genai";
import { TranslationOptionsState } from '../types';

const MAX_RETRIES = 5;
const INITIAL_DELAY_MS = 1000;

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const translateSubtitleBatch = async (
    text: string,
    options: TranslationOptionsState
): Promise<string> => {

    const API_KEY = process.env.API_KEY;
    if (!API_KEY) {
        throw new Error("API_KEY environment variable not set.");
    }
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    
    let prompt = `You are an expert movie subtitle translator. Translate the following subtitle text to Persian. Follow these rules carefully:\n\n`;

    if (options.isNative) {
        prompt += `- The translation must be in native Iranian Persian, using common vocabulary and expressions.\n`;
    }
    if (options.isConversational) {
        prompt += `- The translation must be conversational and colloquial, as if people are actually speaking.\n`;
    }
    if (options.isConceptual) {
        prompt += `- The translation must be conceptual, capturing the core meaning and emotion rather than a literal word-for-word translation. Prioritize natural flow over strict accuracy.\n`;
    }

    prompt += `- Maintain the original line breaks and structure. If there are multiple subtitle blocks separated by newlines, translate each and keep them separated by double newlines.\n`;
    prompt += `- Only return the translated text. Do not add any extra explanations, introductions, or apologies.\n\n`;
    prompt += `Here is the text to translate:\n---\n${text}\n---`;

    let attempts = 0;
    while (attempts < MAX_RETRIES) {
        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });

            const translatedText = response.text.trim();
            return translatedText;
        } catch (error) {
            attempts++;
            const errorMessage = error instanceof Error ? error.message : String(error);

            if (errorMessage.includes('429') || errorMessage.includes('RESOURCE_EXHAUSTED')) {
                if (attempts >= MAX_RETRIES) {
                    console.error("Max retries reached for rate-limited request. Failing.", error);
                    throw new Error("The translation service is busy. Please try again in a few moments.");
                }
                // Exponential backoff with jitter
                const delay = INITIAL_DELAY_MS * Math.pow(2, attempts - 1) + Math.random() * 1000;
                console.warn(`Rate limit hit. Retrying in ${Math.round(delay / 1000)}s... (Attempt ${attempts}/${MAX_RETRIES})`);
                await sleep(delay);
            } else {
                console.error("Error calling Gemini API:", error);
                throw new Error("Failed to translate subtitles due to an unexpected API error.");
            }
        }
    }

    throw new Error("Failed to translate subtitles after multiple retries.");
};
