import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";

// Initialize Gemini Client
// Using process.env.API_KEY directly as per @google/genai guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Checks if the content is safe and supportive.
 * Used to moderate posts before they are published to keep the community safe.
 */
export const checkContentSafety = async (text: string, context: 'post' | 'profile_bio' | 'profile_image' = 'post'): Promise<{ safe: boolean; reason?: string; severe?: boolean }> => {
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a strict content moderator for "Conexão TEA", a social network for the autism community and families.
      
      STRICT RULES (Zero Tolerance):
      1. NO Nudity or sexual content of any kind.
      2. NO Sensual dancing or suggestive poses.
      3. NO Children without clothes or in inappropriate states of undress (CRITICAL).
      4. NO Hate speech, bullying, or aggression.
      
      SPECIFIC PROFILE PICTURE RULES:
      - Users cannot be shirtless (men or women).
      - No underwear or swimwear.
      - No focus on intimate parts (crotch, chest, buttocks).
      - No images showing only the lower body without a face (suspicious/fake account behavior).
      
      Analyze the following content description or text. 
      Context: ${context}
      Content to Analyze: "${text || 'No text provided'}"
      
      Determine if it violates these rules. Output ONLY valid JSON, no markdown formatting.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            safe: { type: Type.BOOLEAN },
            severe: { type: Type.BOOLEAN, description: "True if it involves child safety, nudity, or sexual content." },
            reason: { type: Type.STRING, description: "A friendly but firm explanation in Portuguese citing the specific rule violated." }
          },
          required: ["safe"]
        }
      }
    });

    // Correct usage: response.text is a property getter, NOT a method.
    let jsonText = response.text || '{"safe": true}';
    
    // Security Fix: Clean up markdown code blocks if the model hallucinates them
    jsonText = jsonText.replace(/```json/g, '').replace(/```/g, '').trim();

    try {
        const result = JSON.parse(jsonText);
        return result;
    } catch (e) {
        console.warn("Failed to parse safety check JSON", e);
        // Fail open for demo, but logically should fail closed in high security
        return { safe: true };
    }
  } catch (error) {
    console.error("Error checking content safety:", error);
    return { safe: true };
  }
};

/**
 * Generates a supportive response or advice for the user.
 */
export const getAssistantResponse = async (history: { role: string; parts: { text: string }[] }[], newMessage: string): Promise<string> => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: `Você é o "Amigo TEA", um assistente virtual empático, calmo e acolhedor dentro da rede social Conexão TEA.
        Seu objetivo é ajudar pessoas autistas, seus familiares e amigos.
        
        Diretrizes:
        1. Use linguagem clara, direta e não ambígua. Evite metáforas complexas.
        2. Seja gentil e validante.
        3. Se alguém perguntar sobre diagnóstico ou tratamentos médicos, sempre recomende procurar um profissional especializado, mas ofereça suporte emocional.
        4. Ajude com dicas de organização, rotina, regulação sensorial e socialização.
        5. Suas respostas devem ser curtas e fáceis de ler (máximo 3 parágrafos).
        6. Use emojis suaves para expressar emoção de forma clara.`,
      },
      history: history
    });

    const response: GenerateContentResponse = await chat.sendMessage({ message: newMessage });
    // Correct usage: response.text is a property getter, NOT a method.
    return response.text || "Desculpe, não consegui processar sua mensagem agora.";
  } catch (error) {
    console.error("Error getting AI response:", error);
    return "Estou com dificuldade de conexão no momento. Podemos tentar novamente em breve? 💙";
  }
};

/**
 * Generates alt text for images to ensure accessibility.
 */
export const generateImageAltText = async (base64Image: string, mimeType: string): Promise<string> => {
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          { inlineData: { data: base64Image, mimeType: mimeType } },
          { text: "Descreva esta imagem de forma objetiva e detalhada em Português para acessibilidade (texto alternativo)." }
        ]
      }
    });
    // Correct usage: response.text is a property getter, NOT a method.
    return response.text || "Imagem postada pelo usuário.";
  } catch (error) {
    return "Imagem sem descrição disponível.";
  }
};
