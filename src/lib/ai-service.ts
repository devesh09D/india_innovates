import { AIAnalysisResult, Category, SeverityLevel, Department } from './types';
import { CATEGORY_DEPARTMENT_MAP, SLA_HOURS } from './constants';

// Mock Gemini Vision AI analysis
// In production, replace with actual Vertex AI / Gemini API call
export async function analyzeImageWithAI(imageBase64: string): Promise<AIAnalysisResult> {
  // Simulate API latency
  await new Promise((resolve) => setTimeout(resolve, 1500));

  // Mock AI detection based on patterns (in production, call Gemini)
  const categories: Category[] = [
    'POTHOLE', 'SEWAGE', 'GARBAGE', 'STREET_LIGHT',
    'WATER_SUPPLY', 'ELECTRICITY', 'AIR_QUALITY', 'OTHER',
  ];
  const severities: SeverityLevel[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

  // Simulate confidence-based selection
  const category = categories[Math.floor(Math.random() * categories.length)];
  const severity = severities[Math.floor(Math.random() * severities.length)];
  const confidence = 0.72 + Math.random() * 0.25;

  return {
    category,
    severity,
    confidence: parseFloat(confidence.toFixed(2)),
    description: generateAIDescription(category, severity),
    suggestedDepartment: CATEGORY_DEPARTMENT_MAP[category] as Department,
  };
}

function generateAIDescription(category: Category, severity: SeverityLevel): string {
  const descriptions: Record<Category, Record<SeverityLevel, string>> = {
    POTHOLE: {
      LOW: 'Minor surface crack detected. Monitoring recommended.',
      MEDIUM: 'Pothole of moderate depth detected. Repair needed within SLA.',
      HIGH: 'Large pothole posing risk to vehicles. Immediate repair required.',
      CRITICAL: 'Severe road damage with structural compromise. Emergency repair required.',
    },
    SEWAGE: {
      LOW: 'Minor sewage seepage detected.',
      MEDIUM: 'Sewage overflow affecting pedestrian walkway.',
      HIGH: 'Major sewage blockage causing health hazard.',
      CRITICAL: 'Critical sewage failure. Public health emergency.',
    },
    GARBAGE: {
      LOW: 'Small pile of uncollected garbage.',
      MEDIUM: 'Garbage accumulation needing prompt collection.',
      HIGH: 'Large garbage dump creating environmental hazard.',
      CRITICAL: 'Illegal dumping of hazardous waste detected.',
    },
    STREET_LIGHT: {
      LOW: 'Single street light outage.',
      MEDIUM: 'Multiple street lights non-functional.',
      HIGH: 'Street lighting failure on busy road.',
      CRITICAL: 'Complete lighting failure in high-crime area.',
    },
    WATER_SUPPLY: {
      LOW: 'Minor water pressure issue.',
      MEDIUM: 'Water supply disruption affecting households.',
      HIGH: 'Major water main break.',
      CRITICAL: 'Complete water supply failure. Emergency.',
    },
    ELECTRICITY: {
      LOW: 'Minor power fluctuation.',
      MEDIUM: 'Power outage affecting some households.',
      HIGH: 'Large-scale power failure.',
      CRITICAL: 'Infrastructure damage. Immediate danger to public.',
    },
    AIR_QUALITY: {
      LOW: 'Mild air quality concern.',
      MEDIUM: 'Moderate pollution levels detected.',
      HIGH: 'Dangerous air quality. Health advisory needed.',
      CRITICAL: 'Hazardous air quality. Immediate action required.',
    },
    NOISE_POLLUTION: {
      LOW: 'Minor noise disturbance.',
      MEDIUM: 'Persistent noise exceeding permissible levels.',
      HIGH: 'Severe noise pollution affecting residential area.',
      CRITICAL: 'Extreme noise levels. Public safety concern.',
    },
    PUBLIC_PROPERTY: {
      LOW: 'Minor damage to public property.',
      MEDIUM: 'Significant vandalism requiring repair.',
      HIGH: 'Major structural damage to public infrastructure.',
      CRITICAL: 'Critical infrastructure failure. Safety risk.',
    },
    OTHER: {
      LOW: 'Minor issue detected.',
      MEDIUM: 'Issue requires attention.',
      HIGH: 'Serious issue requiring immediate response.',
      CRITICAL: 'Critical situation requiring emergency action.',
    },
  };

  return descriptions[category]?.[severity] ?? 'Issue detected. Please review and categorize.';
}

// Real Gemini API call (for production)
export async function analyzeImageWithGeminiPro(
  imageBase64: string,
  mimeType: string = 'image/jpeg'
): Promise<AIAnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return analyzeImageWithAI(imageBase64); // Fallback to mock
  }

  const prompt = `You are a civic issue detection AI for PS-CRM, an Indian government complaint management system.
Analyze this image and provide a JSON response with:
- category: one of [POTHOLE, SEWAGE, WATER_SUPPLY, ELECTRICITY, GARBAGE, STREET_LIGHT, PUBLIC_PROPERTY, NOISE_POLLUTION, AIR_QUALITY, OTHER]
- severity: one of [LOW, MEDIUM, HIGH, CRITICAL]
- confidence: number between 0 and 1
- description: brief description of the issue in English
- suggestedDepartment: one of [PWD, WATER_BOARD, ELECTRICITY_DEPT, SANITATION, MUNICIPAL_CORP, TRAFFIC_POLICE, ENVIRONMENT, OTHER]

Respond ONLY with valid JSON.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: mimeType,
                    data: imageBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.1,
            topP: 0.8,
            maxOutputTokens: 512,
          },
        }),
      }
    );

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as AIAnalysisResult;
    }
  } catch (error) {
    console.error('Gemini API error:', error);
  }

  return analyzeImageWithAI(imageBase64); // Fallback
}

export function calculateSLADeadline(severity: SeverityLevel): Date {
  const hours = SLA_HOURS[severity];
  const deadline = new Date();
  deadline.setHours(deadline.getHours() + hours);
  return deadline;
}
