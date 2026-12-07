import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBmi,
  calculateEffectiveOxygenPct,
  evaluateAcclimatization,
  generateOfflineAiResponse,
} from '../src/engine/acclimatizationEngine.ts';

const baseProfile = {
  name: 'Test Climber',
  age: 30,
  heightCm: 180,
  weightKg: 75,
  baselineRestingHr: 60,
  baselineSpo2: 98,
  experienceLevel: 'intermediate',
  maxPreviousAltitudeM: 4000,
  priorAmsHistory: 'none',
  dietaryPreference: 'standard',
  pastExpeditions: [],
  healthSyncEnabled: false,
};

const mountain = {
  id: 'agri-dagi',
  name: 'Ağrı Dağı (Ararat)',
  region: 'Doğu Anadolu',
  country: 'Türkiye',
  latitude: 39.7025,
  longitude: 44.2991,
  summitAltitudeM: 5137,
  baseCampAltitudeM: 3200,
  typicalDays: 5,
};

const mildWeather = {
  fetchedAt: '2026-12-07T12:00:00Z',
  temperatureC: 4,
  apparentTempC: 1,
  windSpeedKmh: 12,
  humidityPct: 50,
  pressureHpa: 690,
  precipitationMm: 0,
  uvIndex: 6,
  weatherCode: 1,
  elevationM: 3200,
  isCached: false,
  dailyForecast: [],
};

const coldStormWeather = {
  ...mildWeather,
  temperatureC: -12,
  apparentTempC: -22,
  windSpeedKmh: 58,
  humidityPct: 22,
  weatherCode: 86,
};

test('calculateBmi computes accurate values and categories', () => {
  const normal = calculateBmi(180, 75);
  assert.equal(normal.bmi, 23.1);
  assert.equal(normal.category, 'normal');

  const under = calculateBmi(180, 56);
  assert.equal(under.category, 'underweight');

  const over = calculateBmi(175, 82);
  assert.equal(over.category, 'overweight');

  const obese = calculateBmi(170, 95);
  assert.equal(obese.category, 'obese');
});

test('calculateEffectiveOxygenPct scales correctly with altitude', () => {
  assert.equal(calculateEffectiveOxygenPct(0), 20.9);
  const o2_3000 = calculateEffectiveOxygenPct(3000);
  const o2_5000 = calculateEffectiveOxygenPct(5000);
  assert.ok(o2_3000 > 14 && o2_3000 < 15.5, `Expected ~14.6%, got ${o2_3000}`);
  assert.ok(o2_5000 > 11 && o2_5000 < 12.2, `Expected ~11.6%, got ${o2_5000}`);
});

test('evaluateAcclimatization returns optimal for balanced biometrics and low symptoms', () => {
  const checkIn = {
    id: 'c1',
    timestamp: '2026-12-07T08:00:00Z',
    altitudeM: 3200,
    ascentGain24hM: 350,
    heartRateBpm: 70,
    spo2Pct: 91,
    sleepHours: 7.5,
    sleepQuality: 4,
    hydrationLiters: 3.2,
    symptoms: {
      headache: 0,
      nausea: 0,
      fatigue: 1,
      dizziness: 0,
      dyspneaAtRest: false,
      ataxia: false,
      confusion: false,
    },
  };

  const res = evaluateAcclimatization(
    baseProfile,
    mountain,
    3200,
    mildWeather,
    checkIn,
    [checkIn],
    'tr'
  );

  assert.equal(res.hasRedFlags, false);
  assert.equal(res.awarenessLevel, 'optimal');
  assert.ok(res.readinessScore >= 82);
  assert.match(res.disclaimer, /tıbbi/i);
});

test('evaluateAcclimatization forces high_risk on red-flag symptoms (ataxia/dyspnea)', () => {
  const redFlagCheckIn = {
    id: 'c2',
    timestamp: '2026-12-07T08:00:00Z',
    altitudeM: 4200,
    ascentGain24hM: 700,
    heartRateBpm: 96,
    spo2Pct: 76,
    sleepHours: 5.0,
    sleepQuality: 2,
    hydrationLiters: 1.8,
    symptoms: {
      headache: 2,
      nausea: 1,
      fatigue: 2,
      dizziness: 2,
      dyspneaAtRest: true,
      ataxia: true,
      confusion: false,
    },
  };

  const res = evaluateAcclimatization(
    baseProfile,
    mountain,
    4200,
    coldStormWeather,
    redFlagCheckIn,
    [redFlagCheckIn],
    'en'
  );

  assert.equal(res.hasRedFlags, true);
  assert.equal(res.awarenessLevel, 'high_risk');
  assert.ok(res.readinessScore < 42);
  assert.match(res.ascentGuidance[0], /descend/i);
});

test('sleep, calories, and hydration scale up in high altitude + cold + vegan diet', () => {
  const veganProfile = { ...baseProfile, dietaryPreference: 'vegan', weightKg: 80 };
  const mildRes = evaluateAcclimatization(veganProfile, mountain, 2200, mildWeather, null, [], 'tr');
  const coldHighRes = evaluateAcclimatization(
    veganProfile,
    mountain,
    4600,
    coldStormWeather,
    null,
    [],
    'tr'
  );

  assert.ok(coldHighRes.sleepPlan.targetHoursMin > mildRes.sleepPlan.targetHoursMin);
  assert.ok(coldHighRes.nutritionPlan.dailyCaloriesMax > mildRes.nutritionPlan.dailyCaloriesMax);
  assert.ok(coldHighRes.nutritionPlan.hydrationTargetLiters > mildRes.nutritionPlan.hydrationTargetLiters);
  const mealText = JSON.stringify(coldHighRes.nutritionPlan.mealSchedule);
  assert.match(mealText, /Mercimek|chia/i);
});

test('generateOfflineAiResponse handles sleep, nutrition, red-flag, and includes disclaimer', () => {
  const assessment = evaluateAcclimatization(baseProfile, mountain, 3500, mildWeather, null, [], 'tr');
  const sleepReply = generateOfflineAiResponse(
    'Bu gece kaç saat uyumalıyım?',
    baseProfile,
    mountain,
    3500,
    mildWeather,
    null,
    assessment,
    'tr'
  );
  assert.match(sleepReply, /Uyku Farkındalık/i);
  assert.match(sleepReply, /tıbbi çalışmayla desteklenmemektedir/i);

  const foodReply = generateOfflineAiResponse(
    'Beslenme ve su planım nasıl olmalı?',
    baseProfile,
    mountain,
    3500,
    mildWeather,
    null,
    assessment,
    'tr'
  );
  assert.match(foodReply, /kcal/i);
  assert.match(foodReply, /Litre/i);
});
