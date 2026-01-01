
import { GoogleGenAI, Type } from "@google/genai";
import { Invoice, InvoiceType } from "../types";

export const geminiService = {
  async generateInvoiceData(prompt: string, currentInvoice: Invoice): Promise<Invoice> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Context: You are an assistant for a car dealership called Autohaus Berkemeier. 
      The user wants to fill out an invoice based on this prompt: "${prompt}".
      
      Return a valid JSON object representing the invoice. 
      Reuse as much information from the current invoice state as possible: ${JSON.stringify(currentInvoice)}.
      
      Instructions:
      1. Detect if it's a vehicle sale (VEHICLE) or service (SERVICE).
      2. Fill out vehicle details (VIN, Model, Make, KM, First Registration, etc.).
      3. Create line items (code, description, quantity, price).
      4. Language must be German.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING, enum: [InvoiceType.VEHICLE, InvoiceType.SERVICE] },
            invoiceNumber: { type: Type.STRING },
            date: { type: Type.STRING },
            customer: {
              type: Type.OBJECT,
              properties: {
                salutation: { type: Type.STRING },
                name: { type: Type.STRING },
                street: { type: Type.STRING },
                zipCity: { type: Type.STRING },
              },
              required: ["name"]
            },
            vehicle: {
              type: Type.OBJECT,
              properties: {
                make: { type: Type.STRING },
                model: { type: Type.STRING },
                vin: { type: Type.STRING },
                licensePlate: { type: Type.STRING },
                mileage: { type: Type.STRING },
                firstRegistration: { type: Type.STRING },
                engineCapacity: { type: Type.STRING },
                powerKW: { type: Type.STRING },
                powerPS: { type: Type.STRING },
              }
            },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  code: { type: Type.STRING },
                  description: { type: Type.STRING },
                  quantity: { type: Type.NUMBER },
                  unit: { type: Type.STRING },
                  price: { type: Type.NUMBER },
                }
              }
            },
            paymentTerms: { type: Type.STRING }
          },
          required: ["type", "customer", "items"]
        }
      }
    });

    try {
      const result = JSON.parse(response.text || '{}');
      return {
        ...currentInvoice,
        ...result,
        items: (result.items || []).map((item: any) => ({
          ...item,
          id: item.id || Math.random().toString(36).substr(2, 9)
        }))
      };
    } catch (e) {
      console.error("AI parse error", e);
      return currentInvoice;
    }
  }
};
