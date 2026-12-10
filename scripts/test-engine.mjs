import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBmi,
  calculateEffectiveOxygenPct,
  calculateHaversineKm,
  estimateAltitudeFromPressureHpa,
  evaluateAcclimatization,
  generateOfflineAiResponse,
  resolveLocationVerification,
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

test('calculateHaversineKm and estimateAltitudeFromPressureHpa compute accurate values', () => {
  const samePoint = calculateHaversineKm(39.7025, 44.2991, 39.7025, 44.2991);
  assert.equal(samePoint, 0);

  // Istanbul (~41.0N, 29.0E) to Agri Dagi (~39.7N, 44.3E) is ~1280-1320 km
  const istToAgri = calculateHaversineKm(41.0082, 28.9784, 39.7025, 44.2991);
  assert.ok(istToAgri > 1200 && istToAgri < 1400, `Expected ~1300 km, got ${istToAgri}`);

  const seaLevel = estimateAltitudeFromPressureHpa(1013.25);
  assert.equal(seaLevel, 0);

  const alt3500 = estimateAltitudeFromPressureHpa(658);
  assert.ok(alt3500 > 3300 && alt3500 < 3700, `Expected ~3500m, got ${alt3500}`);
});

test('city flu scenario suppresses irrelevant acclimatization advice in engine and AI', () => {
  const cityLocation = resolveLocationVerification({
    mode: 'auto_sensor',
    selectedMountain: mountain,
    allMountains: [mountain],
    currentAltitudeM: 120,
    gpsLatitude: 41.0082,
    gpsLongitude: 28.9784,
    gpsAltitudeM: 120,
    barometricPressureHpa: 999,
    source: 'gps_barometer',
  });
  assert.equal(cityLocation.verificationStatus, 'low_altitude_off_mountain');

  const fluCheckIn = {
    id: 'c-flu',
    timestamp: '2026-12-10T09:00:00Z',
    altitudeM: 120,
    ascentGain24hM: 0,
    heartRateBpm: 84,
    spo2Pct: 97,
    sleepHours: 6.5,
    sleepQuality: 3,
    hydrationLiters: 2.0,
    symptoms: {
      headache: 2,
      nausea: 1,
      fatigue: 2,
      dizziness: 1,
      dyspneaAtRest: false,
      ataxia: false,
      confusion: false,
      feverOrChills: true,
      respiratoryCold: true,
      bodyAches: true,
      noRecentAscent48h: true,
    },
  };

  const assessment = evaluateAcclimatization(
    baseProfile,
    mountain,
    120,
    mildWeather,
    fluCheckIn,
    [fluCheckIn],
    'tr',
    cityLocation
  );

  assert.equal(assessment.contextRelevance, 'non_altitude_likely');
  assert.ok(assessment.contextAlertTitle);
  assert.doesNotMatch(assessment.ascentGuidance.join(' '), /Climb High|aklimatizasyon dinlenme günü/i);

  const aiReply = generateOfflineAiResponse(
    'Bugünkü semptomlarımı değerlendir, kaç gün aklimatize olmalıyım?',
    baseProfile,
    mountain,
    120,
    mildWeather,
    fluCheckIn,
    assessment,
    'tr',
    cityLocation
  );
  assert.match(aiReply, /İrtifa Dışı|Grip/i);
  assert.match(aiReply, /tıbbi çalışmayla desteklenmemektedir/i);
});

test('sensor mismatch flags non_altitude_likely when app has 3200m selected but sensors read 180m in city', () => {
  const mismatchLoc = resolveLocationVerification({
    mode: 'auto_sensor',
    selectedMountain: mountain,
    allMountains: [mountain],
    currentAltitudeM: 3200,
    gpsLatitude: 41.0082,
    gpsLongitude: 28.9784,
    gpsAltitudeM: 180,
    source: 'gps',
  });
  assert.equal(mismatchLoc.verificationStatus, 'sensor_mismatch');

  const checkIn = {
    id: 'c-mis',
    timestamp: '2026-12-10T09:00:00Z',
    altitudeM: 3200,
    ascentGain24hM: 0,
    heartRateBpm: 72,
    spo2Pct: 98,
    sleepHours: 7,
    sleepQuality: 3,
    hydrationLiters: 2.2,
    symptoms: {
      headache: 2,
      nausea: 0,
      fatigue: 2,
      dizziness: 0,
      dyspneaAtRest: false,
      ataxia: false,
      confusion: false,
      respiratoryCold: true,
    },
  };

  const res = evaluateAcclimatization(
    baseProfile,
    mountain,
    3200,
    mildWeather,
    checkIn,
    [checkIn],
    'tr',
    mismatchLoc
  );
  assert.equal(res.contextRelevance, 'non_altitude_likely');
  assert.match(res.contextAlertBody ?? '', /180m/);
});

test('high-altitude verified + flu overlap flags possible_non_altitude_at_height and advises rest', () => {
  const onMountainLoc = resolveLocationVerification({
    mode: 'auto_sensor',
    selectedMountain: mountain,
    allMountains: [mountain],
    currentAltitudeM: 3600,
    gpsLatitude: 39.71,
    gpsLongitude: 44.31,
    gpsAltitudeM: 3600,
    barometricPressureHpa: 650,
    source: 'gps_barometer',
  });
  assert.equal(onMountainLoc.verificationStatus, 'on_mountain_verified');

  const sickAtHeight = {
    id: 'c-sick-high',
    timestamp: '2026-12-10T09:00:00Z',
    altitudeM: 3600,
    ascentGain24hM: 300,
    heartRateBpm: 80,
    spo2Pct: 88,
    sleepHours: 6.5,
    sleepQuality: 3,
    hydrationLiters: 3.0,
    symptoms: {
      headache: 1,
      nausea: 0,
      fatigue: 1,
      dizziness: 0,
      dyspneaAtRest: false,
      ataxia: false,
      confusion: false,
      feverOrChills: true,
      respiratoryCold: true,
    },
  };

  const res = evaluateAcclimatization(
    baseProfile,
    mountain,
    3600,
    mildWeather,
    sickAtHeight,
    [sickAtHeight],
    'en',
    onMountainLoc
  );
  assert.equal(res.contextRelevance, 'possible_non_altitude_at_height');
  assert.ok(res.awarenessLevel === 'rest_recommended' || res.awarenessLevel === 'high_risk');
});

test('verified on-mountain clean check-in produces altitude_applicable and optimal/caution', () => {
  const verifiedLoc = resolveLocationVerification({
    mode: 'auto_sensor',
    selectedMountain: mountain,
    allMountains: [mountain],
    currentAltitudeM: 3400,
    gpsLatitude: 39.71,
    gpsLongitude: 44.31,
    gpsAltitudeM: 3400,
    source: 'gps',
  });
  assert.equal(verifiedLoc.verificationStatus, 'on_mountain_verified');

  const cleanCheckIn = {
    id: 'c-clean',
    timestamp: '2026-12-10T09:00:00Z',
    altitudeM: 3400,
    ascentGain24hM: 300,
    heartRateBpm: 72,
    spo2Pct: 90,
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
    3400,
    mildWeather,
    cleanCheckIn,
    [cleanCheckIn],
    'tr',
    verifiedLoc
  );
  assert.equal(res.contextRelevance, 'altitude_applicable');
  assert.equal(res.locationVerificationStatus, 'on_mountain_verified');
  assert.equal(res.awarenessLevel, 'optimal');
});
