import { GoogleGenAI } from "@google/genai";

// This is a Vercel Serverless Function (Node.js runtime)
// It acts as a secure proxy between the frontend and the Gemini API.
export default async function handler(request, response) {
  // Only allow POST requests for this endpoint
  if (request.method !== 'POST') {
    response.setHeader('Allow', ['POST']);
    return response.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    // Vercel automatically parses the JSON body for POST requests.
    const { prompt } = request.body;

    // Validate that a prompt was provided
    if (!prompt || typeof prompt !== 'string') {
      return response.status(400).json({ error: 'A "prompt" string is required in the request body.' });
    }
    
    // Check for the API key from Vercel Environment Variables. This is crucial for security.
    if (!process.env.GEMINI_API_KEY) {
      console.error("GEMINI_API_KEY environment variable not set.");
      // Do not expose internal details to the client
      return response.status(500).json({ error: 'Server configuration error.' });
    }
    
    // Initialize the Gemini client with the secure API key
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    // Use the model specified in the requirements
    const modelName = 'gemini-2.5-flash';

    // Call the Gemini API with the prompt from the frontend
    const geminiResponse = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      // A consistent temperature is used, matching the original frontend logic
      config: {
        temperature: 0.7,
      }
    });

    const text = geminiResponse.text;
    
    // Send the successful response back to the frontend
    return response.status(200).json({ text });

  } catch (error) {
    console.error("Error in Vercel Gemini function:", error);
    // Return a generic error message to avoid leaking implementation details
    return response.status(500).json({ error: 'An internal server error occurred while contacting the AI service.' });
  }
}
