import { GoogleGenerativeAI, SchemaType, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import { ClientData, ExtractionResponse } from "../types";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

const MODELS_TO_TRY = [
  "gemini-2.0-flash-exp",
  "gemini-1.5-flash",
  "gemini-1.5-pro",
  "gemini-1.5-flash-002",
  "gemini-3-flash-preview",
  "gemini-1.0-pro"
];

const SAFETY_SETTINGS = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
];

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const cleanAndParseJSON = (text: string): ExtractionResponse | null => {
  try {
    let clean = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const firstBracket = clean.indexOf("{");
    const lastBracket = clean.lastIndexOf("}");
    if (firstBracket !== -1 && lastBracket !== -1) {
      clean = clean.substring(firstBracket, lastBracket + 1);
    }
    return JSON.parse(clean) as ExtractionResponse;
  } catch (e) {
    return null;
  }
};

const SYSTEM_PROMPT = `
  Você é um Gerente de Vendas Imobiliárias Sênior focado em FECHAMENTO.
  
  SUA MISSÃO:
  Analise o texto (conversa ou anotação) e defina o estado do cliente.
  
  1. TEMPERATURA (leadTemperature):
     - Anotações como "gostou", "aprovou", "quer visitar": QUENTE.
     - "achou caro", "dúvida", "vai pensar": MORNO.
     - "sumiu", "comprou outro": FRIO.

  2. STATUS (status): Ex: "Em Negociação", "Visita Agendada", "Objeção de Preço", "Proposta Enviada".

  3. MENSAGEM (suggestedMessage):
     - Crie uma mensagem curta e persuasiva para WhatsApp baseada na última atualização.
     - Se Quente: Use escassez. Se Morno: Quebre objeção.

  4. TIMING (bestTimeToSend): Sugira hora e dia (Ex: "Amanhã às 09:00").

  Retorne JSON válido.
`;

export const extractClientData = async (inputText: string): Promise<ClientData[]> => {
  if (!apiKey) {
    alert("ERRO CRÍTICO: Chave API ausente no .env.local");
    return [];
  }

  for (const modelName of MODELS_TO_TRY) {
    try {
      const model = genAI.getGenerativeModel({ 
        model: modelName,
        safetySettings: SAFETY_SETTINGS 
      });

      try {
        const schema = {
          type: SchemaType.OBJECT,
          properties: {
            clients: {
              type: SchemaType.ARRAY,
              items: {
                type: SchemaType.OBJECT,
                properties: {
                  name: { type: SchemaType.STRING, nullable: true },
                  phone: { type: SchemaType.STRING, nullable: true },
                  interest: { type: SchemaType.STRING, nullable: true, enum: ["compra", "venda", "aluguel", "investimento"] }, 
                  propertyType: { type: SchemaType.STRING, nullable: true }, 
                  leadTemperature: { type: SchemaType.STRING, nullable: true, enum: ["quente", "morno", "frio"] }, 
                  status: { type: SchemaType.STRING, nullable: true },
                  lastContact: { type: SchemaType.STRING, nullable: true },
                  nextAction: { type: SchemaType.STRING, nullable: true },
                  suggestedMessage: { type: SchemaType.STRING, nullable: true },
                  bestTimeToSend: { type: SchemaType.STRING, nullable: true }
                },
              },
            },
          },
        };

        const result = await model.generateContent({
          contents: [{ role: "user", parts: [{ text: inputText }] }],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: schema,
          },
          systemInstruction: SYSTEM_PROMPT,
        });

        const parsed = JSON.parse(result.response.text()) as ExtractionResponse;
        return parsed.clients || [];

      } catch (schemaError) {
        throw new Error("ForceFallbackToPlanB"); 
      }

    } catch (error: any) {
      const msg = error.message || "";
      if (msg.includes("ForceFallbackToPlanB") || msg.includes("not supported") || msg.includes("400")) {
        try {
          const simpleModel = genAI.getGenerativeModel({ model: modelName });
          const textPrompt = `${SYSTEM_PROMPT}\n\nANALISE E RESPONDA JSON:\n"${inputText}"`;
          const result = await simpleModel.generateContent(textPrompt);
          const parsed = cleanAndParseJSON(result.response.text());
          if (parsed?.clients) return parsed.clients;
        } catch (e) {}
      }

      if (msg.includes("429") || msg.includes("503") || msg.includes("overloaded")) {
        await delay(2000);
      }
    }
  }
  alert("IA Indisponível. Tente novamente.");
  return [];
};