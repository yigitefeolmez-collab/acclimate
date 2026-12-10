import { generateOfflineAiResponse } from '../engine/acclimatizationEngine';
import {
  AcclimatizationAssessment,
  ChatMessage,
  ClimberProfile,
  DailyCheckIn,
  Language,
  LocationContextSnapshot,
  Mountain,
  WeatherSnapshot,
} from '../types/models';

export { generateOfflineAiResponse };

interface AskAiParams {
  userMessage: string;
  history: ChatMessage[];
  profile: ClimberProfile;
  mountain: Mountain;
  currentAltitudeM: number;
  weather: WeatherSnapshot | null;
  latestCheckIn: DailyCheckIn | null;
  assessment: AcclimatizationAssessment;
  locationContext: LocationContextSnapshot | null;
  apiKey: string;
  model: string;
  language: Language;
}

function buildSystemInstruction(params: AskAiParams): string {
  const {
    profile,
    mountain,
    currentAltitudeM,
    weather,
    latestCheckIn,
    assessment,
    locationContext,
    language,
  } = params;

  const langNote =
    language === 'tr'
      ? 'Respond in clear, empathetic, structured Turkish.'
      : 'Respond in clear, empathetic, structured English.';

  const contextJson = {
    climber: {
      age: profile.age,
      bmi: assessment.bmi,
      bmiCategory: assessment.bmiCategory,
      weightKg: profile.weightKg,
      heightCm: profile.heightCm,
      baselineRestingHr: profile.baselineRestingHr,
      baselineSpo2: profile.baselineSpo2,
      experienceLevel: profile.experienceLevel,
      maxPreviousAltitudeM: profile.maxPreviousAltitudeM,
      priorAmsHistory: profile.priorAmsHistory,
      dietaryPreference: profile.dietaryPreference,
      pastExpeditionsCount: profile.pastExpeditions.length,
    },
    locationAndWeather: {
      mountain: mountain.name,
      region: `${mountain.region}, ${mountain.country}`,
      coordinates: { lat: mountain.latitude, lon: mountain.longitude },
      summitAltitudeM: mountain.summitAltitudeM,
      currentAltitudeM,
      effectiveOxygenPct: assessment.effectiveOxygenPct,
      weather: weather
        ? {
            temperatureC: weather.temperatureC,
            apparentTempC: weather.apparentTempC,
            windSpeedKmh: weather.windSpeedKmh,
            humidityPct: weather.humidityPct,
            pressureHpa: weather.pressureHpa,
            isCached: weather.isCached,
          }
        : 'Unavailable',
    },
    latestCheckIn: latestCheckIn
      ? {
          altitudeM: latestCheckIn.altitudeM,
          ascentGain24hM: latestCheckIn.ascentGain24hM,
          heartRateBpm: latestCheckIn.heartRateBpm,
          spo2Pct: latestCheckIn.spo2Pct,
          sleepHours: latestCheckIn.sleepHours,
          sleepQuality: latestCheckIn.sleepQuality,
          hydrationLiters: latestCheckIn.hydrationLiters,
          symptoms: latestCheckIn.symptoms,
        }
      : 'None logged yet',
    locationContext: locationContext
      ? {
          mode: locationContext.mode,
          source: locationContext.source,
          verificationStatus: locationContext.verificationStatus,
          resolvedAltitudeM: locationContext.resolvedAltitudeM,
          barometricPressureHpa: locationContext.barometricPressureHpa,
          distanceToSelectedMountainKm: locationContext.distanceToSelectedMountainKm,
          nearestMountainName: locationContext.nearestMountainName,
        }
      : 'Manual / unverified',
    awarenessEngineOutput: {
      contextRelevance: assessment.contextRelevance,
      nonAltitudeFlagCount: assessment.nonAltitudeFlagCount,
      readinessScore: assessment.readinessScore,
      awarenessLevel: assessment.awarenessLevel,
      hasRedFlags: assessment.hasRedFlags,
      recommendedSleepHours: `${assessment.sleepPlan.targetHoursMin}-${assessment.sleepPlan.targetHoursMax}`,
      recommendedCalories: `${assessment.nutritionPlan.dailyCaloriesMin}-${assessment.nutritionPlan.dailyCaloriesMax}`,
      recommendedHydrationLiters: assessment.nutritionPlan.hydrationTargetLiters,
    },
  };

  return `You are AccliMate AI, a high-altitude mountaineering acclimatization awareness assistant.
${langNote}

STRICT SAFETY & COMPLIANCE RULES:
1. Explicitly remind the user in a concise closing note that your insights are for personal awareness only, are NOT backed by any clinical or medical study, and do NOT replace professional medical diagnosis or advice.
2. NEVER prescribe medications, drug dosages (such as acetazolamide/dexamethasone dosing), or clinical diagnoses.
3. If \`hasRedFlags\` is true OR the user reports shortness of breath at rest, ataxia (loss of balance), or confusion, immediately prioritize stopping ascent, descending to lower altitude (or urgent medical care if at low altitude), and seeking professional medical help.
4. Personalize your reflection using the user's live parameters below (BMI/VKİ, past altitude experience, mountain coordinates & weather, SpO2, resting HR, symptoms, sleep, and nutrition needs). Keep answers actionable, concise, and easy to read on a phone screen in a tent.
5. CRITICAL CONTEXT RULE: Always check \`awarenessEngineOutput.contextRelevance\` and \`locationContext.verificationStatus\`. If \`contextRelevance\` is \`non_altitude_likely\` or \`low_altitude_inactive\` (user is in the city/<1800m, sensor mismatches the selected peak, or symptoms look like flu/cold such as fever, sore throat, cough, body aches), DO NOT give irrelevant altitude acclimatization schedules or "climb high, sleep low" days—explicitly explain that altitude acclimatization does not apply to their current location/symptoms and advise general rest, hydration, and consulting a doctor if needed. If \`contextRelevance\` is \`possible_non_altitude_at_height\`, clearly note that infection/flu signs overlap with altitude stress and advise pausing ascent until recovered.

LIVE CLIMBER CONTEXT:
${JSON.stringify(contextJson, null, 2)}`;
}

export async function askAccliMateAi(
  params: AskAiParams
): Promise<{ text: string; source: 'gemini' | 'offline' }> {
  const envKey =
    typeof process !== 'undefined' ? process.env?.EXPO_PUBLIC_GEMINI_API_KEY ?? '' : '';
  const effectiveKey = (params.apiKey || envKey).trim();

  if (!effectiveKey) {
    return {
      text: generateOfflineAiResponse(
        params.userMessage,
        params.profile,
        params.mountain,
        params.currentAltitudeM,
        params.weather,
        params.latestCheckIn,
        params.assessment,
        params.language,
        params.locationContext
      ),
      source: 'offline',
    };
  }

  try {
    const model = params.model || 'gemini-2.5-flash';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(effectiveKey)}`;

    const recentContents = params.history.slice(-6).map((msg) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }],
    }));

    recentContents.push({
      role: 'user',
      parts: [{ text: params.userMessage }],
    });

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: buildSystemInstruction(params) }],
        },
        contents: recentContents,
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 700,
        },
      }),
    });

    clearTimeout(timer);

    if (!response.ok) {
      throw new Error(`Gemini API HTTP ${response.status}`);
    }

    const data = await response.json();
    const text: string | undefined =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

    if (!text) {
      throw new Error('Empty Gemini response');
    }

    return { text, source: 'gemini' };
  } catch {
    return {
      text: generateOfflineAiResponse(
        params.userMessage,
        params.profile,
        params.mountain,
        params.currentAltitudeM,
        params.weather,
        params.latestCheckIn,
        params.assessment,
        params.language,
        params.locationContext
      ),
      source: 'offline',
    };
  }
}
