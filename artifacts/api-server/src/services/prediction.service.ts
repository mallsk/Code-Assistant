import type { WeatherSnapshot } from "./weather.service";

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";

export interface PredictionResult {
  risk: RiskLevel;
  prediction: string;
}

export function assessRisk(
  severity: number,
  weather: WeatherSnapshot | null
): PredictionResult {
  const humidity = weather?.humidity ?? 50;
  const rainfall = weather?.rainfall ?? 0;

  if (severity > 60 && humidity > 80 && rainfall > 10) {
    return {
      risk: "HIGH",
      prediction:
        "Disease is likely to spread rapidly. Immediate intervention required. High humidity and rainfall create optimal conditions for pathogen proliferation.",
    };
  }

  if (severity > 40 || (humidity > 65 && rainfall > 5) || severity > 50) {
    return {
      risk: "MEDIUM",
      prediction:
        "Moderate risk of disease progression. Monitor closely over the next 3-5 days. Conditions are somewhat favorable for disease development.",
    };
  }

  return {
    risk: "LOW",
    prediction:
      "Low risk of disease progression. Current weather conditions are not particularly favorable for pathogen spread. Continue standard monitoring.",
  };
}

export function generateRecommendations(
  diseaseName: string,
  severity: number,
  risk: RiskLevel,
  weather: WeatherSnapshot | null
): string[] {
  const recommendations: string[] = [];

  if (diseaseName.toLowerCase() === "healthy" || severity === 0) {
    return [
      "Continue regular crop monitoring",
      "Maintain proper irrigation schedule",
      "Apply preventive organic treatments if needed",
    ];
  }

  if (risk === "HIGH") {
    recommendations.push(
      "Apply broad-spectrum fungicide immediately",
      "Remove and destroy severely infected plant parts",
      "Increase inspection frequency to daily",
      "Consider quarantine measures for affected area",
      "Consult a local agricultural extension officer"
    );
  } else if (risk === "MEDIUM") {
    recommendations.push(
      "Apply targeted fungicide or bactericide treatment",
      "Monitor crop closely for next 3-5 days",
      "Prune affected leaves to improve air circulation"
    );
  } else {
    recommendations.push(
      "Apply preventive organic treatment",
      "Maintain standard monitoring schedule"
    );
  }

  if (weather && weather.humidity > 70) {
    recommendations.push("Improve field drainage to reduce humidity");
    recommendations.push("Avoid overhead irrigation; use drip irrigation instead");
  }

  if (weather && weather.rainfall > 5) {
    recommendations.push("Avoid over-irrigation given recent rainfall");
  }

  if (severity > 60) {
    recommendations.push("Document affected areas with GPS coordinates for tracking");
  }

  return recommendations.slice(0, 6);
}
