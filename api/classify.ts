import { GoogleGenAI, Type } from '@google/genai';
import { SearchQuery, AIResponse } from '../types';

export const config = {
  runtime: 'edge',
};

// This function now lives on the server and is the single place where the Gemini API is called.
const classifyWebsiteWithGemini = async (websiteText: string, query: SearchQuery): Promise<AIResponse> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set on the server.");
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      detectedCategory: {
        type: Type.STRING,
        description: "The business category detected from the website text, such as Contractor, Manufacturer, Supplier, etc.",
      },
      summary: {
        type: Type.STRING,
        description: "A brief, one-sentence summary of the company's business based on the website text.",
      },
      evidence: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING,
        },
        description: "A list of 2-3 short, direct quotes from the website text that support the classification and summary.",
      },
      isMatch: {
        type: Type.BOOLEAN,
        description: `A boolean indicating if the website is a relevant match for a user searching for a '${query.category}' business. A directory or social media page is not a match.`,
      },
    },
    required: ["detectedCategory", "summary", "evidence", "isMatch"],
  };

  const prompt = `Analyze the following website text to determine if the company is a good match for a user searching for a "${query.category}" of "${query.product}" in "${query.location}".

Website Text:
---
${websiteText}
---

Based on the text, perform the following tasks:
1.  **Detect Business Category:** Identify the primary business category of the company (e.g., Contractor, Manufacturer, Supplier, Builders Merchant, etc.). If no specific category is clear, use "Unknown".
2.  **Summarize Business:** Provide a concise, one-sentence summary of what the company does, focusing on its relevance to "${query.product}".
3.  **Find Evidence:** Extract 2-3 short, direct quotes from the text that strongly support your analysis. If no good evidence is found, return an empty array.
4.  **Determine Match:** Conclude if this company is a relevant match. A company is a match ONLY if its primary business category is "${query.category}". A company that sells "${query.product}" but is a different category (e.g., a Manufacturer when the user wants a Contractor) is NOT a match. A general directory, social media page, or online marketplace is also NOT a match.

**Crucial Rule:** Be very critical when assigning the 'Manufacturer' category. A company that only *sells*, *distributes*, or *installs* products from other brands is NOT a manufacturer. A true manufacturer designs and creates the product themselves. Look for keywords like "our factory", "we produce", "we design and engineer". Conversely, keywords like "we stock top brands", "we partner with", "we supply products from" indicate they are likely a Supplier, Distributor, or Contractor.

Return your response in the specified JSON format.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: responseSchema,
      temperature: 0.1,
    }
  });
  const jsonResponse = JSON.parse(response.text.trim());
  return jsonResponse as AIResponse;
};

export default async function handler(request: Request) {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*', // Adjust for production if needed
  };
  
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Only POST method is allowed.' }), {
      status: 405,
      headers,
    });
  }

  try {
    const { websiteText, query } = await request.json();

    if (!websiteText || !query) {
      return new Response(JSON.stringify({ error: 'Missing "websiteText" or "query" in request body.' }), {
        status: 400,
        headers,
      });
    }

    const aiResponse = await classifyWebsiteWithGemini(websiteText, query);

    return new Response(JSON.stringify(aiResponse), {
      status: 200,
      headers,
    });

  } catch (error: any) {
    console.error("Error in /api/classify:", error);
    const errorMessage = error.message || "An unexpected error occurred during classification.";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers,
    });
  }
}