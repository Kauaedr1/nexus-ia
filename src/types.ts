export interface ClientData {
  id: string; // O RG Único do cliente
  name: string | null;
  phone: string | null;
  interest: "compra" | "venda" | "aluguel" | "investimento" | null;
  propertyType: string | null;
  leadTemperature: "quente" | "morno" | "frio" | null;
  status: string | null;
  lastContact: string | null;
  nextAction: string | null;
  suggestedMessage: string | null;
  bestTimeToSend: string | null;
  notes?: string;
  documents?: Record<string, boolean>; // O Checklist da Caixa
}

export interface ExtractionResponse {
  clients: Omit<ClientData, 'id' | 'documents'>[];
}