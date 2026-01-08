import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { StyleOption, Script, Character, PanelScript } from '../types';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  // In a real app, you'd want to show a friendly message to the user.
  // For this context, we assume the key is always present.
  console.error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

// Helper to create schema dynamically based on panel count if needed, 
// but for now we can keep the description generic or update it inside the function.
// However, since schema is passed in config, we'll define a function to get it.

const getScriptSchema = (panelCount: number) => ({
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "웹툰의 제목 (10자 내외)" },
    characters: {
      type: Type.ARRAY,
      description: "웹툰에 등장하는 인물 목록 (1-2명)",
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "등장인물 이름" },
          desc: { type: Type.STRING, description: "등장인물의 외모나 성격에 대한 간단한 설명" },
        },
        required: ["name", "desc"],
      },
    },
    panels: {
      type: Type.ARRAY,
      description: `${panelCount}개의 패널로 구성된 웹툰의 각 장면`,
      items: {
        type: Type.OBJECT,
        properties: {
          num: { type: Type.INTEGER, description: `패널 번호 (1부터 ${panelCount}까지)` },
          scene: { type: Type.STRING, description: "장면이나 배경에 대한 구체적인 시각적 설명" },
          dialogue: { type: Type.STRING, description: "해당 패널의 대사. 대사가 없으면 빈 문자열." },
        },
        required: ["num", "scene", "dialogue"],
      },
    },
  },
  required: ["title", "characters", "panels"],
});

export const generateScript = async (theme: string, panelCount: number): Promise<Script> => {
  try {
    const prompt = `주제: "${theme}"\n이 주제를 바탕으로 재미있는 ${panelCount}컷 웹툰 대본을 작성해줘. 응답은 반드시 JSON 형식이어야 해.`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: getScriptSchema(panelCount),
      },
    });

    const jsonText = response.text.trim();
    const parsedScript = JSON.parse(jsonText);

    // Basic validation
    if (!parsedScript.panels || parsedScript.panels.length !== panelCount) {
      // Relaxed validation: Sometimes models might generate +/- 1, but we prefer exact match.
      // If it's a critical error, throw. For now, let's warn.
      console.warn(`Requested ${panelCount} panels but got ${parsedScript.panels?.length}`);
      if (!parsedScript.panels) throw new Error("No panels generated.");
    }
    
    return parsedScript as Script;

  } catch (error) {
    console.error("Error generating script:", error);
    throw new Error("대본 생성에 실패했습니다. 프롬프트를 수정하거나 다시 시도해주세요.");
  }
};

export const generatePanelImage = async (
  panel: PanelScript,
  characters: Character[],
  style: StyleOption
): Promise<string> => {
  try {
    const characterDescriptions = characters.map(c => `${c.name} (${c.desc})`).join(', ');
    
    // Updated prompt: Removed panel.dialogue to prevent broken text generation.
    // Added strong negative constraints against text/speech bubbles.
    const prompt = `
      A high-quality webtoon panel in a ${style.prompt} style.
      Scene description: ${panel.scene}.
      Characters in scene: ${characterDescriptions}.
      
      IMPORTANT: The image must be purely visual. Do NOT include any text, speech bubbles, word balloons, or sound effects (SFX) in the image.
      The image should be vibrant, clean, and follow the specified art style.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.[0];
    if (part && part.inlineData) {
      const base64ImageBytes = part.inlineData.data;
      return `data:image/png;base64,${base64ImageBytes}`;
    } else {
      throw new Error("No image data received from API.");
    }
  } catch (error) {
    console.error("Error generating image:", error);
    throw new Error("이미지 생성에 실패했습니다.");
  }
};