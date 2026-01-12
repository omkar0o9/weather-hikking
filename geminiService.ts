
import { GoogleGenAI, Type } from "@google/genai";
import { WeatherData, Alert } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export async function getTrailInsight(weather: WeatherData, alerts: Alert[]): Promise<string> {
  try {
    const prompt = `
      Act as an expert mountain safety guide for Mount Rainier.
      Current Weather: ${weather.temp}°F, ${weather.condition}, Wind: ${weather.windSpeed}, Humidity: ${weather.humidity}%, UV: ${weather.uvIndex}.
      Active Alerts: ${alerts.map(a => `${a.type}: ${a.title} - ${a.description}`).join('; ')}.
      
      Provide a concise, 1-sentence safety advice for hikers. 
      Focus on immediate risks or specific preparations.
      Example format: "Trail conditions are optimal, but UV levels are rising. Apply SPF 50."
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        maxOutputTokens: 60,
        temperature: 0.7,
      },
    });

    return response.text || "Systems nominal. Stay alert and follow marked trails.";
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return "Weather systems are updating. Exercise caution in canyon areas.";
  }
}
