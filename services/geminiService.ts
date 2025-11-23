import { GoogleGenAI, Type } from "@google/genai";
import { EvaluationResult } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY });

/**
 * Evaluates the English text and returns a score (1-5) and feedback.
 */
export const evaluateEnglishLevel = async (text: string): Promise<EvaluationResult> => {
  if (!text || text.trim().length === 0) {
    throw new Error("Please enter some text.");
  }

  const model = "gemini-2.5-flash";
  const prompt = `
    Analyze the following English text submitted by a non-native speaker.
    Determine the proficiency level on a scale of 1 to 5 based on grammar, vocabulary, natural flow, and idiom usage.

    Scale definitions:
    1: Broken English, simple words, grammatical errors.
    2: Understandable but awkward, basic grammar, limited vocabulary.
    3: Conversational, minor errors, clear meaning but obviously non-native.
    4: Fluent, complex sentence structures, very few errors, near-native.
    5: Natural, idiomatic, indistinguishable from a native speaker (American English).

    Text to analyze: "${text}"

    IMPORTANT INSTRUCTIONS FOR JSON OUTPUT:
    - 'score': The integer level (1-5).
    - 'feedback': Provide specific, actionable advice on EXACTLY what to change to reach Level 5. Point out specific non-native phrasing and explain the native alternative.
    - 'betterVersion': A completely natural, American English native version of the text.
    - 'reasoning': Brief explanation of the score.
  `;

  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.INTEGER, description: "Score from 1 to 5" },
          feedback: { type: Type.STRING, description: "Specific corrections to reach level 5." },
          betterVersion: { type: Type.STRING, description: "A more natural, native-sounding version of the input." },
          reasoning: { type: Type.STRING, description: "Short explanation of why this score was given." }
        },
        required: ["score", "feedback", "betterVersion", "reasoning"]
      }
    }
  });

  const jsonText = response.text;
  if (!jsonText) throw new Error("No response from AI");
  
  return JSON.parse(jsonText) as EvaluationResult;
};

/**
 * Generates a character avatar based on the proficiency score.
 */
export const generateAvatar = async (score: number, contextText: string): Promise<string> => {
  const model = "gemini-2.5-flash-image";

  // Base style: City Boys / Byeonki style + Collectible Figure on Base
  const baseStyle = `
    Object: A 3D art toy figurine standing on a collectible display pedestal.
    Art Style: 'City Boys' by Byeonki. 
    Key features: Perfectly round spherical head, small cute ears, chubby cute proportions, soft vinyl/matte plastic texture. 
    Composition: Full body shot, camera slightly above to show the character standing on the round base. Center framed.
    Render: Soft studio lighting, clean solid background, high-quality Blender 3D render, ambient occlusion, cute and pure vibe.
  `;

  let specificStyle = "";
  
  switch (score) {
    case 1:
      specificStyle = "Level 1 (Prototype): The figure and the base are made of unpainted grey clay. It looks like a work-in-progress sculpt on a turntable. Rough texture. No colors. Expression is neutral/blank.";
      break;
    case 2:
      specificStyle = "Level 2 (Basic): Simple flat coloring. Character wears a plain white t-shirt. Standing on a simple, plain white plastic disc base. Matte finish. Mass-produced look. Eyes are simple black dots.";
      break;
    case 3:
      specificStyle = "Level 3 (Fresh): Polished paint job. Cute pastel hoodie. Standing on a clean, pastel-colored cylindrical pedestal that matches the outfit. A standard collectible. Cute round face.";
      break;
    case 4:
      specificStyle = "Level 4 (Stylish): Trendy fashionista. Layers (jacket over hoodie), accessories (headphones or glasses). Standing on a detailed street-style base (concrete texture). Face is expressive.";
      break;
    case 5:
      specificStyle = "Level 5 (Native Icon): The ultimate 'Secret Rare' figure. While keeping the round cute toy aesthetic, the facial features are slightly sharper and more defined (suggesting a higher nose bridge and American facial structure). Expression is a confident, cool American smile. Wears premium American streetwear (Varsity jacket, backwards cap, high-tops). Standing on a glowing holographic or gold podium. Radiates native-speaker confidence.";
      break;
    default:
      specificStyle = "A generic toy on a stand.";
  }

  const prompt = `
    Generate a cute 3D collectible figure image.
    ${baseStyle}
    ${specificStyle}
    
    Contextual Action: The character is acting out this sentence: "${contextText}".
    The pose and props should reflect the meaning of the sentence in a cute, stylized way.
  `;

  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
    config: {
        // No responseSchema for image generation models
    }
  });

  // Extract image
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }

  throw new Error("Failed to generate image.");
};
