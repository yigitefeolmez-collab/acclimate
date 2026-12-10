export type Language = 'tr' | 'en';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced' | 'extreme';

export type DietaryPreference =
  | 'standard'
  | 'vegetarian'
  | 'vegan'
  | 'gluten_free'
  | 'high_protein';

export type PriorAmsHistory = 'none' | 'mild' | 'moderate_severe';

export interface PastExpedition {
  id: string;
  mountainName: string;
  maxAltitudeM: number;
  year: number;
  symptomSeverity: 'none' | 'mild' | 'moderate' | 'severe';
  notes?: string;
}

export interface ClimberProfile {
  name: string;
  age: number;
  heightCm: number;
  weightKg: number;
  baselineRestingHr: number;
  baselineSpo2: number;
  experienceLevel: ExperienceLevel;
  maxPreviousAltitudeM: number;
  priorAmsHistory: PriorAmsHistory;
  dietaryPreference: DietaryPreference;
  pastExpeditions: PastExpedition[];
  healthSyncEnabled: boolean;
}

export interface Mountain {
  id: string;
  name: string;
  region: string;
  country: string;
  latitude: number;
  longitude: number;
  summitAltitudeM: number;
  baseCampAltitudeM: number;
  typicalDays: number;
  isCustom?: boolean;
}

export interface DailyForecastItem {
  date: string;
  tempMin: number;
  tempMax: number;
  windMax: number;
  precipProb: number;
  weatherCode: number;
}

export interface WeatherSnapshot {
  fetchedAt: string;
  temperatureC: number;
  apparentTempC: number;
  windSpeedKmh: number;
  humidityPct: number;
  pressureHpa: number;
  precipitationMm: number;
  uvIndex: number;
  weatherCode: number;
  elevationM: number;
  isCached: boolean;
  dailyForecast: DailyForecastItem[];
}

export type SymptomLevel = 0 | 1 | 2 | 3;

export interface SymptomScores {
  headache: SymptomLevel;
  nausea: SymptomLevel;
  fatigue: SymptomLevel;
  dizziness: SymptomLevel;
  dyspneaAtRest: boolean;
  ataxia: boolean;
  confusion: boolean;
  feverOrChills?: boolean;
  respiratoryCold?: boolean;
  bodyAches?: boolean;
  noRecentAscent48h?: boolean;
}

export interface DailyCheckIn {
  id: string;
  timestamp: string;
  altitudeM: number;
  ascentGain24hM: number;
  heartRateBpm: number;
  spo2Pct: number;
  sleepHours: number;
  sleepQuality: 1 | 2 | 3 | 4 | 5;
  hydrationLiters: number;
  symptoms: SymptomScores;
  notes?: string;
}

export type AwarenessLevel = 'optimal' | 'caution' | 'rest_recommended' | 'high_risk';

export type FactorImpact = 'positive' | 'neutral' | 'warning' | 'critical';

export interface FactorBreakdownItem {
  label: string;
  impact: FactorImpact;
  detail: string;
}

export interface SleepPlan {
  targetHoursMin: number;
  targetHoursMax: number;
  priorityTips: string[];
  scheduleSuggestion: string;
}

export interface MealScheduleItem {
  phase: string;
  timing: string;
  items: string[];
}

export interface NutritionPlan {
  dailyCaloriesMin: number;
  dailyCaloriesMax: number;
  hydrationTargetLiters: number;
  carbPct: number;
  proteinPct: number;
  fatPct: number;
  mealSchedule: MealScheduleItem[];
  notes: string[];
}

export type LocationMode = 'auto_sensor' | 'manual_mountain' | 'manual_city';

export type LocationVerificationStatus =
  | 'on_mountain_verified'
  | 'high_altitude_unlisted'
  | 'low_altitude_off_mountain'
  | 'sensor_mismatch'
  | 'manual_on_mountain'
  | 'manual_off_mountain';

export interface LocationContextSnapshot {
  checkedAt: string | null;
  mode: LocationMode;
  source: 'gps_barometer' | 'gps' | 'barometer' | 'watch_sync' | 'manual';
  gpsLatitude?: number;
  gpsLongitude?: number;
  gpsAltitudeM?: number;
  barometricPressureHpa?: number;
  barometricAltitudeM?: number;
  resolvedAltitudeM?: number;
  distanceToSelectedMountainKm?: number;
  nearestMountainName?: string;
  verificationStatus: LocationVerificationStatus;
  note?: string;
}

export type ContextRelevance =
  | 'altitude_applicable'
  | 'possible_non_altitude_at_height'
  | 'non_altitude_likely'
  | 'low_altitude_inactive';

export interface AcclimatizationAssessment {
  bmi: number;
  bmiCategory: 'underweight' | 'normal' | 'overweight' | 'obese';
  effectiveOxygenPct: number;
  symptomScore: number;
  hasRedFlags: boolean;
  awarenessLevel: AwarenessLevel;
  readinessScore: number;
  contextRelevance: ContextRelevance;
  contextAlertTitle?: string;
  contextAlertBody?: string;
  locationVerificationStatus: LocationVerificationStatus;
  nonAltitudeFlagCount: number;
  factorBreakdown: FactorBreakdownItem[];
  sleepPlan: SleepPlan;
  nutritionPlan: NutritionPlan;
  ascentGuidance: string[];
  disclaimer: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  source: 'gemini' | 'offline';
}

export type WearableProvider = 'manual' | 'health_connect' | 'apple_health';

export interface AppSettings {
  language: Language;
  disclaimerAcceptedAt: string | null;
  geminiApiKey: string;
  geminiModel: string;
  wearableProvider: WearableProvider;
}
