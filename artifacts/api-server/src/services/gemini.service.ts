import { GoogleGenAI } from "@google/genai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY environment variable is required");
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface DiseaseDetectionResult {
  cropName: string;
  diseaseName: string;
  severity: number;
  confidence: number;
  symptoms: string[];
  causes: string[];
}

export async function analyzeCropImage(
  imageBase64: string,
  mimeType: string
): Promise<DiseaseDetectionResult> {
  const prompt = `You are an expert agricultural plant pathologist. Analyze this crop leaf image and provide a disease assessment.

Return ONLY a valid JSON object with exactly this structure (no markdown, no explanation):
{
  "cropName": "name of the crop plant",
  "diseaseName": "specific disease name or 'Healthy' if no disease detected",
  "severity": <integer 0-100, where 0=healthy, 100=severely diseased>,
  "confidence": <integer 0-100, your confidence in this diagnosis>,
  "symptoms": ["symptom 1", "symptom 2", "symptom 3"],
  "causes": ["cause 1", "cause 2", "cause 3"]
}

Be precise and professional. If the image is not a crop/plant, return cropName: "Unknown", diseaseName: "Unable to analyze", severity: 0, confidence: 0 with empty arrays.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              mimeType,
              data: imageBase64,
            },
          },
          { text: prompt },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      maxOutputTokens: 8192,
    },
  });

  const text = response.text ?? "{}";
  const cleaned = text.replace(/```json\n?|\n?```/g, "").trim();
  const parsed = JSON.parse(cleaned) as DiseaseDetectionResult;

  return {
    cropName: parsed.cropName ?? "Unknown",
    diseaseName: parsed.diseaseName ?? "Unknown",
    severity: Math.min(100, Math.max(0, Number(parsed.severity) || 0)),
    confidence: Math.min(100, Math.max(0, Number(parsed.confidence) || 0)),
    symptoms: Array.isArray(parsed.symptoms) ? parsed.symptoms : [],
    causes: Array.isArray(parsed.causes) ? parsed.causes : [],
  };
}
