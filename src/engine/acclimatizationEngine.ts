import type {
  AcclimatizationAssessment,
  AwarenessLevel,
  ClimberProfile,
  DailyCheckIn,
  DietaryPreference,
  FactorBreakdownItem,
  Language,
  MealScheduleItem,
  Mountain,
  WeatherSnapshot,
} from '../types/models';

const ENGINE_DISCLAIMER: Record<Language, string> = {
  tr: 'AccliMate yalnızca farkındalık amaçlıdır; herhangi bir tıbbi çalışmayla desteklenmez ve tıbbi tanı, tedavi veya profesyonel sağlık tavsiyesi yerine geçmez.',
  en: 'AccliMate is for awareness purposes only; it is not backed by clinical/medical studies and does not constitute medical diagnosis, treatment, or professional healthcare advice.',
};

export function calculateBmi(
  heightCm: number,
  weightKg: number
): { bmi: number; category: AcclimatizationAssessment['bmiCategory'] } {
  const safeHeightM = Math.max(1.0, heightCm / 100);
  const safeWeight = Math.max(30, weightKg);
  const bmi = Number((safeWeight / (safeHeightM * safeHeightM)).toFixed(1));
  let category: AcclimatizationAssessment['bmiCategory'] = 'normal';
  if (bmi < 18.5) category = 'underweight';
  else if (bmi < 25) category = 'normal';
  else if (bmi < 30) category = 'overweight';
  else category = 'obese';
  return { bmi, category };
}

export function calculateEffectiveOxygenPct(altitudeM: number): number {
  const safeAlt = Math.max(0, altitudeM);
  const effective = 20.9 * Math.exp(-safeAlt / 8434.5);
  return Number(Math.max(4.0, Math.min(20.9, effective)).toFixed(1));
}

function getExpectedSpo2Floor(altitudeM: number): number {
  if (altitudeM < 2000) return 94;
  if (altitudeM < 3000) return 90;
  if (altitudeM < 4000) return 85;
  if (altitudeM < 5000) return 79;
  return 73;
}

function buildMealsForDiet(
  diet: DietaryPreference,
  lang: Language,
  isCold: boolean
): MealScheduleItem[] {
  const tr = lang === 'tr';
  const warmDrink = isCold
    ? tr
      ? 'Sıcak zencefilli / ıhlamurlu elektrolit içecek'
      : 'Warm ginger herbal electrolyte drink'
    : tr
      ? '500ml elektrolitli su'
      : '500ml electrolyte water';

  switch (diet) {
    case 'vegan':
      return [
        {
          phase: tr ? 'Sabah Kampı' : 'Morning Camp',
          timing: '06:00 – 07:30',
          items: tr
            ? ['Yulaf ezmesi + chia tohumu + hurma & ceviz', 'Kuru kayısı ve yer fıstığı ezmesi', warmDrink]
            : ['Oatmeal + chia seeds + dates & walnuts', 'Dried apricots & peanut butter', warmDrink],
        },
        {
          phase: tr ? 'Tırmanış İçi Atıştırma' : 'Trail Fuel',
          timing: tr ? 'Her 60–90 dk' : 'Every 60–90 min',
          items: tr
            ? ['Kuru incir, üzüm, badem karışımı', 'Karbonhidrat jeli veya enerji barı', 'Saatte 400–600ml ılık su']
            : ['Dried figs, raisins & almond trail mix', 'Carb gel or plant-based energy bar', '400–600ml warm water/hr'],
        },
        {
          phase: tr ? 'Akşam Toparlanma' : 'Evening Recovery',
          timing: '17:30 – 19:00',
          items: tr
            ? ['Mercimek / nohut bazlı sıcak çorba', 'Esmer pirinç veya kinoa ile sebze sote', 'Yatmadan 1 saat önce sıcak bitki çayı']
            : ['Warm lentil or chickpea soup', 'Brown rice or quinoa with sautéed vegetables', 'Warm herbal tea 1h before sleep'],
        },
      ];
    case 'vegetarian':
      return [
        {
          phase: tr ? 'Sabah Kampı' : 'Morning Camp',
          timing: '06:00 – 07:30',
          items: tr
            ? ['Yumurtalı / peynirli sıcak tost veya menemen', 'Ballı yulaf ve muz', warmDrink]
            : ['Warm egg & cheese toast or omelet', 'Oatmeal with honey & banana', warmDrink],
        },
        {
          phase: tr ? 'Tırmanış İçi Atıştırma' : 'Trail Fuel',
          timing: tr ? 'Her 60–90 dk' : 'Every 60–90 min',
          items: tr
            ? ['Kuru meyve & fındık karışımı', 'Kaşar küpleri & tam tahıllı kraker', 'Saatte 400–600ml su']
            : ['Dried fruit & nut mix', 'Cheddar cubes & wholegrain crackers', '400–600ml water/hr'],
        },
        {
          phase: tr ? 'Akşam Toparlanma' : 'Evening Recovery',
          timing: '17:30 – 19:00',
          items: tr
            ? ['Sıcak tarhana veya mercimek çorbası', 'Sebzeli makarna / bulgur pilavı + yoğurt', 'Yatmadan önce ılık süt veya papatya çayı']
            : ['Warm lentil or vegetable soup', 'Pasta or bulgur bowl with yogurt', 'Warm milk or chamomile tea pre-bed'],
        },
      ];
    case 'gluten_free':
      return [
        {
          phase: tr ? 'Sabah Kampı' : 'Morning Camp',
          timing: '06:00 – 07:30',
          items: tr
            ? ['Haşlanmış yumurta + avokado/peynir', 'Pirinç patlağı veya glutensiz yulaf + bal', warmDrink]
            : ['Boiled eggs + avocado/cheese', 'Gluten-free oats or rice cakes + honey', warmDrink],
        },
        {
          phase: tr ? 'Tırmanış İçi Atıştırma' : 'Trail Fuel',
          timing: tr ? 'Her 60–90 dk' : 'Every 60–90 min',
          items: tr
            ? ['Hurma, badem, kuru kayısı', 'Glutensiz enerji barı & bitter çikolata', 'Elektrolitli ılık su']
            : ['Dates, almonds, dried apricots', 'GF energy bar & dark chocolate', 'Warm electrolyte water'],
        },
        {
          phase: tr ? 'Akşam Toparlanma' : 'Evening Recovery',
          timing: '17:30 – 19:00',
          items: tr
            ? ['Glutensiz kemik/sebze suyu çorba', 'Pirinç veya patates püresi + ızgara tavuk/mercimek', 'Sıcak zencefil çayı']
            : ['Warm broth or vegetable soup', 'Rice or mashed potato + grilled chicken/lentils', 'Hot ginger tea'],
        },
      ];
    case 'high_protein':
      return [
        {
          phase: tr ? 'Sabah Kampı' : 'Morning Camp',
          timing: '06:00 – 07:30',
          items: tr
            ? ['2–3 yumurta + lor/beyaz peynir', 'Yulaf + muz (karbonhidrat dengesi için)', warmDrink]
            : ['2–3 eggs + cottage cheese', 'Oats + banana (for altitude carbs)', warmDrink],
        },
        {
          phase: tr ? 'Tırmanış İçi Atıştırma' : 'Trail Fuel',
          timing: tr ? 'Her 60–90 dk' : 'Every 60–90 min',
          items: tr
            ? ['Hindi füme / protein bar + kuru hurma', 'Badem & kuru üzüm karışımı', 'Saatte 450–600ml su']
            : ['Turkey jerky / protein bar + dates', 'Almond & raisin mix', '450–600ml water/hr'],
        },
        {
          phase: tr ? 'Akşam Toparlanma' : 'Evening Recovery',
          timing: '17:30 – 19:00',
          items: tr
            ? ['Sıcak mercimek/tavuk çorbası', 'Ton balığı / tavuk / et + pirinç veya bulgur', 'Yatmadan önce kazein/yoğurt + ılık su']
            : ['Warm chicken or lentil soup', 'Tuna / chicken / beef + rice or bulgur', 'Yogurt & warm herbal tea pre-bed'],
        },
      ];
    case 'standard':
    default:
      return [
        {
          phase: tr ? 'Sabah Kampı' : 'Morning Camp',
          timing: '06:00 – 07:30',
          items: tr
            ? ['Sıcak yulaf lapası veya menemen + tam buğday ekmek', 'Bal, ceviz ve kuru kayısı', warmDrink]
            : ['Warm porridge or eggs + wholegrain bread', 'Honey, walnuts & dried apricots', warmDrink],
        },
        {
          phase: tr ? 'Tırmanış İçi Atıştırma' : 'Trail Fuel',
          timing: tr ? 'Her 60–90 dk' : 'Every 60–90 min',
          items: tr
            ? ['Kuru incir/üzüm, fındık, bitter çikolata', 'Kompleks karbonhidrat barı', 'Her molada 250–300ml su']
            : ['Dried fruit, nuts, dark chocolate', 'Complex carb bar', '250–300ml water every break'],
        },
        {
          phase: tr ? 'Akşam Toparlanma' : 'Evening Recovery',
          timing: '17:30 – 19:00',
          items: tr
            ? ['Sıcak mercimek veya şehriye çorbası (sodyum & sıvı desteği)', 'Makarna / pilav + hafif protein', 'Yatmadan önce kafeinsiz sıcak bitki çayı']
            : ['Warm soup (sodium & fluid replenishment)', 'Pasta or rice + lean protein', 'Caffeine-free warm herbal tea before sleep'],
        },
      ];
  }
}

export function evaluateAcclimatization(
  profile: ClimberProfile,
  mountain: Mountain,
  currentAltitudeM: number,
  weather: WeatherSnapshot | null,
  latestCheckIn: DailyCheckIn | null,
  _history: DailyCheckIn[],
  language: Language
): AcclimatizationAssessment {
  const tr = language === 'tr';
  const { bmi, category: bmiCategory } = calculateBmi(profile.heightCm, profile.weightKg);
  const effectiveOxygenPct = calculateEffectiveOxygenPct(currentAltitudeM);
  const factors: FactorBreakdownItem[] = [];

  let riskPoints = 0;

  // 1. Symptom evaluation
  const sym = latestCheckIn?.symptoms;
  const symptomScore = sym ? sym.headache + sym.nausea + sym.fatigue + sym.dizziness : 0;
  const hasRedFlags = Boolean(sym && (sym.dyspneaAtRest || sym.ataxia || sym.confusion));

  if (hasRedFlags) {
    riskPoints += 55;
    factors.push({
      label: tr ? 'Kritik Semptom İşareti' : 'Critical Symptom Flag',
      impact: 'critical',
      detail: tr
        ? 'Dinlenme halinde nefes darlığı, denge kaybı veya bilinç bulanıklığı işaretlendi.'
        : 'Shortness of breath at rest, ataxia, or confusion was flagged.',
    });
  } else if (symptomScore >= 6) {
    riskPoints += 30;
    factors.push({
      label: tr ? 'Orta-Belirgin Semptom Yükü' : 'Moderate-Notable Symptoms',
      impact: 'critical',
      detail: tr
        ? `Toplam semptom farkındalık skoru ${symptomScore}/12; dinlenme ve irtifa sabitleme öncelikli.`
        : `Total symptom awareness score ${symptomScore}/12; rest and stabilizing altitude are prioritized.`,
    });
  } else if (symptomScore >= 3) {
    riskPoints += 15;
    factors.push({
      label: tr ? 'Hafif Semptom Gözlemi' : 'Mild Symptom Observation',
      impact: 'warning',
      detail: tr
        ? `Semptom skoru ${symptomScore}/12; tempoyu düşürüp hidrasyonu artırmak faydalı.`
        : `Symptom score ${symptomScore}/12; slowing pace and increasing hydration is helpful.`,
    });
  } else {
    factors.push({
      label: tr ? 'Semptom Durumu' : 'Symptom Status',
      impact: 'positive',
      detail: tr
        ? `Düşük semptom yükü (${symptomScore}/12).`
        : `Low symptom burden (${symptomScore}/12).`,
    });
  }

  // 2. BMI (VKİ) awareness
  if (bmiCategory === 'underweight') {
    riskPoints += 8;
    factors.push({
      label: tr ? `VKİ (${bmi})` : `BMI (${bmi})`,
      impact: 'warning',
      detail: tr
        ? 'Düşük VKİ soğuk stresine karşı enerji rezervinin daha hızlı tükenmesine yol açabilir; sık karbonhidrat alımı önemli.'
        : 'Lower BMI can deplete energy reserves faster in cold stress; frequent carbohydrate intake is important.',
    });
  } else if (bmiCategory === 'overweight' || bmiCategory === 'obese') {
    riskPoints += bmiCategory === 'obese' ? 12 : 6;
    factors.push({
      label: tr ? `VKİ (${bmi})` : `BMI (${bmi})`,
      impact: 'warning',
      detail: tr
        ? 'Yüksek VKİ dik eğimde oksijen talebini artırabilir; daha yavaş ritim ve daha uzun dinlenme aralıkları önerilir.'
        : 'Higher BMI can increase oxygen demand on steep ascents; slower pacing and longer rest intervals are helpful.',
    });
  } else {
    factors.push({
      label: tr ? `VKİ (${bmi})` : `BMI (${bmi})`,
      impact: 'positive',
      detail: tr
        ? 'Dengeli vücut kitle indeksi enerji/efor oranını destekliyor.'
        : 'Balanced BMI supports steady energy-to-exertion ratio.',
    });
  }

  // 3. Past altitude experience & prior AMS history
  const altGap = currentAltitudeM - profile.maxPreviousAltitudeM;
  if (profile.priorAmsHistory === 'moderate_severe') {
    riskPoints += 14;
    factors.push({
      label: tr ? 'Geçmiş İrtifa Hassasiyeti' : 'Prior Altitude Sensitivity',
      impact: 'warning',
      detail: tr
        ? 'Önceki tırmanışlarda orta/şiddetli irtifa rahatsızlığı bildirildiği için daha kademeli yükselme gerekir.'
        : 'Prior moderate/severe altitude discomfort reported; a more gradual ascent profile is warranted.',
    });
  } else if (profile.experienceLevel === 'beginner' && currentAltitudeM >= 3000) {
    riskPoints += 12;
    factors.push({
      label: tr ? 'İrtifa Deneyimi' : 'Altitude Experience',
      impact: 'warning',
      detail: tr
        ? `İlk yüksek irtifa deneyimi bölgesi (${currentAltitudeM}m); günlük uyku irtifası artışı 300-400m ile sınırlandırılmalı.`
        : `Entering new altitude zone (${currentAltitudeM}m); keep daily sleeping elevation gain around 300–400m.`,
    });
  } else if (altGap > 600 && currentAltitudeM >= 3500) {
    riskPoints += 8;
    factors.push({
      label: tr ? 'Yeni İrtifa Eşiği' : 'New Altitude Threshold',
      impact: 'neutral',
      detail: tr
        ? `Kişisel rekorun (${profile.maxPreviousAltitudeM}m) ${altGap}m üzerindesiniz.`
        : `You are ${altGap}m above your previous personal max (${profile.maxPreviousAltitudeM}m).`,
    });
  } else {
    factors.push({
      label: tr ? 'İrtifa Deneyimi' : 'Altitude Experience',
      impact: 'positive',
      detail: tr
        ? `Geçmiş ${profile.maxPreviousAltitudeM}m tecrübesi mevcut irtifa (${currentAltitudeM}m) için güçlü referans sağlıyor.`
        : `Past ${profile.maxPreviousAltitudeM}m experience provides a solid reference for ${currentAltitudeM}m.`,
    });
  }

  // 4. Mountain geographic location & weather
  const temp = weather?.temperatureC ?? 2;
  const apparent = weather?.apparentTempC ?? temp;
  const wind = weather?.windSpeedKmh ?? 15;
  const humidity = weather?.humidityPct ?? 45;
  const isVeryCold = apparent <= -8 || temp <= -5;
  const isWindyOrStormy = wind >= 45 || (weather?.weatherCode ?? 0) >= 85;
  const isDryAir = humidity <= 35;

  if (isWindyOrStormy || isVeryCold) {
    riskPoints += isWindyOrStormy && isVeryCold ? 14 : 8;
    factors.push({
      label: tr ? `Dağ Koşulları (${mountain.name})` : `Mountain Weather (${mountain.name})`,
      impact: 'warning',
      detail: tr
        ? `Hissedilen ${Math.round(apparent)}°C, rüzgar ${Math.round(wind)} km/s; soğuk stresi enerji ve uyku ihtiyacını yükseltiyor.`
        : `Feels like ${Math.round(apparent)}°C, wind ${Math.round(wind)} km/h; cold stress raises energy and sleep needs.`,
    });
  } else {
    factors.push({
      label: tr ? `Dağ Koşulları (${mountain.name})` : `Mountain Weather (${mountain.name})`,
      impact: 'positive',
      detail: tr
        ? `${Math.round(temp)}°C, rüzgar ${Math.round(wind)} km/s; çevre koşulları yönetilebilir.`
        : `${Math.round(temp)}°C, wind ${Math.round(wind)} km/h; environmental conditions are manageable.`,
    });
  }

  // 5. Biometrics (HR, SpO2, Sleep, Ascent Gain)
  if (latestCheckIn) {
    const hrDelta = latestCheckIn.heartRateBpm - profile.baselineRestingHr;
    const spo2Floor = getExpectedSpo2Floor(latestCheckIn.altitudeM);

    if (latestCheckIn.spo2Pct < spo2Floor - 4) {
      riskPoints += 18;
      factors.push({
        label: tr ? `SpO₂ (${latestCheckIn.spo2Pct}%)` : `SpO₂ (${latestCheckIn.spo2Pct}%)`,
        impact: 'critical',
        detail: tr
          ? `${latestCheckIn.altitudeM}m için beklenen tipik eşik (${spo2Floor}%) belirgin altında; ısınma, derin solunum ve dinlenme önemli.`
          : `Noticeably below typical range (${spo2Floor}%) for ${latestCheckIn.altitudeM}m; prioritize warmth, deep breathing, and rest.`,
      });
    } else if (latestCheckIn.spo2Pct < spo2Floor) {
      riskPoints += 9;
      factors.push({
        label: tr ? `SpO₂ (${latestCheckIn.spo2Pct}%)` : `SpO₂ (${latestCheckIn.spo2Pct}%)`,
        impact: 'warning',
        detail: tr
          ? `SpO₂ değeriniz (${latestCheckIn.spo2Pct}%) uyum bandının alt sınırında.`
          : `Your SpO₂ (${latestCheckIn.spo2Pct}%) is on the lower boundary of the adaptation band.`,
      });
    } else {
      factors.push({
        label: tr ? `SpO₂ (${latestCheckIn.spo2Pct}%)` : `SpO₂ (${latestCheckIn.spo2Pct}%)`,
        impact: 'positive',
        detail: tr
          ? `${latestCheckIn.altitudeM}m irtifası için beklenen aralıkta.`
          : `Within expected range for ${latestCheckIn.altitudeM}m.`,
      });
    }

    if (hrDelta >= 26) {
      riskPoints += 12;
      factors.push({
        label: tr ? `Dinlenme Nabzı (+${hrDelta} bpm)` : `Resting HR (+${hrDelta} bpm)`,
        impact: 'warning',
        detail: tr
          ? `Deniz seviyesi bazal nabzınıza (${profile.baselineRestingHr} bpm) göre belirgin yükselme var.`
          : `Noticeably elevated compared to your sea-level baseline (${profile.baselineRestingHr} bpm).`,
      });
    }

    if (latestCheckIn.ascentGain24hM > 500 && latestCheckIn.altitudeM >= 3000) {
      riskPoints += 10;
      factors.push({
        label: tr ? '24s İrtifa Kazancı' : '24h Elevation Gain',
        impact: 'warning',
        detail: tr
          ? `Son 24 saatte +${latestCheckIn.ascentGain24hM}m çıkış yapıldı; 3000m üzerinde günlük uyku irtifası artışını ≤500m tutmak genel farkındalık kuralıdır.`
          : `+${latestCheckIn.ascentGain24hM}m gained in 24h; keeping sleeping elevation gain ≤500m above 3000m is a common awareness rule.`,
      });
    }

    if (latestCheckIn.sleepHours < 6 || latestCheckIn.sleepQuality <= 2) {
      riskPoints += 8;
    }
  }

  const readinessScore = Math.max(5, Math.min(98, 100 - riskPoints));

  let awarenessLevel: AwarenessLevel = 'optimal';
  if (hasRedFlags || readinessScore < 42) awarenessLevel = 'high_risk';
  else if (readinessScore < 64 || symptomScore >= 5) awarenessLevel = 'rest_recommended';
  else if (readinessScore < 82 || symptomScore >= 2) awarenessLevel = 'caution';

  // Sleep Plan Calculation
  let sleepMin = 7.5;
  let sleepMax = 8.5;
  if (currentAltitudeM >= 3500) {
    sleepMin += 0.5;
    sleepMax += 0.5;
  }
  if (isVeryCold) {
    sleepMin += 0.5;
    sleepMax += 0.5;
  }
  if (latestCheckIn && latestCheckIn.sleepHours < 6.5) {
    sleepMin += 0.5;
    sleepMax += 0.5;
  }
  if (awarenessLevel === 'rest_recommended' || awarenessLevel === 'high_risk') {
    sleepMin = Math.max(sleepMin, 8.5);
    sleepMax = Math.max(sleepMax, 9.5);
  }
  sleepMin = Number(Math.min(9.5, sleepMin).toFixed(1));
  sleepMax = Number(Math.min(10.5, sleepMax).toFixed(1));

  const priorityTips: string[] = tr
    ? [
        'Yüksekte tırman, alçakta uyu (Climb High, Sleep Low) prensibini koruyun.',
        'Yatmadan 1 saat önce kafein/ağır yağlı yemekten kaçının; ılık bitki çayı tüketin.',
        isVeryCold
          ? 'Ayakları ısıtmak için uyku tulumuna sıcak su matarası koyun ve kuru termal çorap giyin.'
          : 'Çadır içinde baş hafif yükseltilmiş pozisyonda uyumaya çalışın.',
        currentAltitudeM >= 3500
          ? 'Yüksek irtifada periyodik solunum (Cheyne-Stokes hissi) sık görülür; paniklemeden yavaş burun nefesi sürdürün.'
          : 'Uyku öncesi 5 dakika yavaş diyafram nefesi nabzı sakinleştirir.',
      ]
    : [
        'Follow the "Climb High, Sleep Low" pacing awareness rule.',
        'Avoid caffeine and heavy greasy meals 1 hour before bed; sip warm herbal tea.',
        isVeryCold
          ? 'Place a warm water bottle inside your sleeping bag and wear dry thermal socks.'
          : 'Keep your upper body slightly elevated in your sleeping bag if comfortable.',
        currentAltitudeM >= 3500
          ? 'Periodic breathing at altitude can occur; stay calm and focus on slow nasal breaths.'
          : 'Practice 5 minutes of slow diaphragmatic breathing before sleep.',
      ];

  const scheduleSuggestion = tr
    ? currentAltitudeM >= 4000
      ? '20:30 hazırlık · 21:00 uyku · 05:30 uyanış (gün içi 20 dk öğle dinlenmesi)'
      : '21:30 hazırlık · 22:00 uyku · 06:00 uyanış'
    : currentAltitudeM >= 4000
      ? '20:30 wind-down · 21:00 sleep · 05:30 wake (plus 20m midday rest)'
      : '21:30 wind-down · 22:00 sleep · 06:00 wake';

  // Nutrition & Hydration Calculation (BMI, weight, altitude, cold, humidity)
  const bmrApprox = 22 * profile.weightKg + 500;
  const altMultiplier =
    currentAltitudeM >= 4500 ? 1.55 : currentAltitudeM >= 3000 ? 1.42 : 1.3;
  const coldBonus = isVeryCold ? 250 : 0;
  const bmiAdjust = bmiCategory === 'underweight' ? 200 : bmiCategory === 'obese' ? -150 : 0;
  const baseCalories = Math.round((bmrApprox * altMultiplier + coldBonus + bmiAdjust) / 50) * 50;
  const dailyCaloriesMin = Math.max(1900, baseCalories - 150);
  const dailyCaloriesMax = baseCalories + 250;

  let hydrationTargetLiters =
    profile.weightKg * 0.035 +
    (currentAltitudeM >= 3000 ? 0.9 : 0.4) +
    (isDryAir || wind >= 30 ? 0.4 : 0);
  hydrationTargetLiters = Number(Math.max(2.5, Math.min(5.5, hydrationTargetLiters)).toFixed(1));

  // High altitude favors carbohydrate metabolism (higher O2 efficiency per kcal)
  const carbPct = profile.dietaryPreference === 'high_protein' ? 52 : 60;
  const proteinPct = profile.dietaryPreference === 'high_protein' ? 26 : 18;
  const fatPct = 100 - carbPct - proteinPct;

  const nutritionNotes: string[] = tr
    ? [
        `Mevcut irtifada (%${effectiveOxygenPct} efektif O₂) karbonhidratlar yağlara kıyasla birim oksijen başına daha verimli enerji üretir.`,
        `Günlük ${hydrationTargetLiters} L sıvı hedefini tek seferde değil, saatte 250–350ml küçük yudumlarla tamamlayın.`,
        'Alkol ve sedatifler solunum dürtüsünü baskılayabileceği için yüksek irtifada tamamen kaçının.',
      ]
    : [
        `At ${currentAltitudeM}m (${effectiveOxygenPct}% effective O₂), carbohydrates yield more energy per unit of oxygen than fats.`,
        `Spread your ${hydrationTargetLiters} L fluid goal evenly (250–350ml/hr) rather than chugging at once.`,
        'Avoid alcohol and sedatives at altitude as they can blunt respiratory drive during sleep.',
      ];

  // Ascent Guidance
  const ascentGuidance: string[] = [];
  if (hasRedFlags) {
    ascentGuidance.push(
      tr
        ? 'ACİL FARKINDALIK: Yükselmeyi durdurun. Dinlenme halinde nefes darlığı, denge kaybı veya bilinç bulanıklığı varsa derhal alçalmaya başlayın ve sağlık desteği isteyin.'
        : 'URGENT AWARENESS: Stop ascending. If experiencing dyspnea at rest, ataxia, or confusion, descend immediately and seek medical help.'
    );
  } else if (awarenessLevel === 'rest_recommended') {
    ascentGuidance.push(
      tr
        ? 'Bugün daha yüksek kampa çıkmak yerine mevcut irtifada aklimatizasyon dinlenme günü yapmayı değerlendirin.'
        : 'Consider taking an acclimatization rest day at your current elevation before moving higher.'
    );
  } else if (awarenessLevel === 'caution') {
    ascentGuidance.push(
      tr
        ? 'Kademeli ve konuşabilir tempoda ilerleyin; günlük uyku irtifası artışını 300–500m bandında tutun.'
        : 'Proceed at a conversational pace and keep sleeping elevation gain within 300–500m per day.'
    );
  } else {
    ascentGuidance.push(
      tr
        ? `${mountain.name} rotasında mevcut veriler dengeli uyum gösteriyor; "yüksekte yürü, alçakta uyu" yaklaşımını sürdürün.`
        : `Current indicators suggest balanced adaptation on ${mountain.name}; maintain "climb high, sleep low" habits.`
    );
  }

  ascentGuidance.push(
    tr
      ? `${mountain.name} (${mountain.latitude.toFixed(2)}°, ${mountain.longitude.toFixed(2)}°) zirve hedefi ${mountain.summitAltitudeM}m — kalan yükseklik: ${Math.max(0, mountain.summitAltitudeM - currentAltitudeM)}m.`
      : `${mountain.name} (${mountain.latitude.toFixed(2)}°, ${mountain.longitude.toFixed(2)}°) summit is ${mountain.summitAltitudeM}m — remaining gain: ${Math.max(0, mountain.summitAltitudeM - currentAltitudeM)}m.`
  );

  return {
    bmi,
    bmiCategory,
    effectiveOxygenPct,
    symptomScore,
    hasRedFlags,
    awarenessLevel,
    readinessScore,
    factorBreakdown: factors,
    sleepPlan: {
      targetHoursMin: sleepMin,
      targetHoursMax: sleepMax,
      priorityTips,
      scheduleSuggestion,
    },
    nutritionPlan: {
      dailyCaloriesMin,
      dailyCaloriesMax,
      hydrationTargetLiters,
      carbPct,
      proteinPct,
      fatPct,
      mealSchedule: buildMealsForDiet(profile.dietaryPreference, language, isVeryCold),
      notes: nutritionNotes,
    },
    ascentGuidance,
    disclaimer: ENGINE_DISCLAIMER[language],
  };
}

export function generateOfflineAiResponse(
  userQuery: string,
  profile: ClimberProfile,
  mountain: Mountain,
  currentAltitudeM: number,
  weather: WeatherSnapshot | null,
  latestCheckIn: DailyCheckIn | null,
  assessment: AcclimatizationAssessment,
  language: Language
): string {
  const tr = language === 'tr';
  const q = userQuery.toLowerCase();
  const disclaimerNote = tr
    ? '\n\n⚠️ Not: Bu değerlendirme yalnızca farkındalık amaçlıdır; herhangi bir tıbbi çalışmayla desteklenmemektedir ve tıbbi tavsiye yerine geçmez.'
    : '\n\n⚠️ Note: This evaluation is for awareness purposes only, is not backed by medical studies, and is not medical advice.';

  if (assessment.hasRedFlags) {
    return (
      (tr
        ? `🚨 Önemli Farkındalık Uyarısı (${currentAltitudeM}m — ${mountain.name}):\nSon kaydınızda dinlenme halinde nefes darlığı, denge kaybı veya bilinç bulanıklığı gibi kritik işaretler bulunuyor. Çevrimdışı farkındalık motoru bu durumda yukarı çıkışın durdurulmasını, derhal daha düşük irtifaya inilmesini ve profesyonel tıbbi yardım alınmasını önceliklendirir.`
        : `🚨 Critical Awareness Alert (${currentAltitudeM}m — ${mountain.name}):\nYour latest entry flagged critical signs (dyspnea at rest, ataxia, or confusion). The offline awareness engine prioritizes halting ascent immediately, descending to lower elevation, and seeking professional medical help.`) +
      disclaimerNote
    );
  }

  const wantsSleep = /uyku|uyuma|gece|yat|sleep|rest|insomnia/.test(q);
  const wantsFood = /beslen|yemek|kalori|su|sıvı|hidrasyon|iç|food|eat|nutrition|water|hydrat/.test(q);
  const wantsAscent = /yüksel|tırman|zirve|dinlen|ascend|climb|summit|500|safe|güven/.test(q);

  const weatherLine = weather
    ? tr
      ? `Hava: ${Math.round(weather.temperatureC)}°C (hissedilen ${Math.round(weather.apparentTempC)}°C), rüzgar ${Math.round(weather.windSpeedKmh)} km/s, basınç ${Math.round(weather.pressureHpa)} hPa.`
      : `Weather: ${Math.round(weather.temperatureC)}°C (feels ${Math.round(weather.apparentTempC)}°C), wind ${Math.round(weather.windSpeedKmh)} km/h, pressure ${Math.round(weather.pressureHpa)} hPa.`
    : tr
      ? 'Hava durumu önbelleği henüz alınmadı.'
      : 'Weather snapshot not fetched yet.';

  if (wantsSleep) {
    return (
      (tr
        ? `🌙 Uyku Farkındalık Önerisi (${mountain.name}, ${currentAltitudeM}m):\n• Önerilen süre: ${assessment.sleepPlan.targetHoursMin}–${assessment.sleepPlan.targetHoursMax} saat\n• Kamp düzeni: ${assessment.sleepPlan.scheduleSuggestion}\n• İpuçları:\n  - ${assessment.sleepPlan.priorityTips.join('\n  - ')}\n• Bağlam: VKİ ${assessment.bmi}, son uyku ${latestCheckIn?.sleepHours ?? '-'} saat, ${weatherLine}`
        : `🌙 Sleep Awareness Guidance (${mountain.name}, ${currentAltitudeM}m):\n• Target duration: ${assessment.sleepPlan.targetHoursMin}–${assessment.sleepPlan.targetHoursMax} hours\n• Camp schedule: ${assessment.sleepPlan.scheduleSuggestion}\n• Tips:\n  - ${assessment.sleepPlan.priorityTips.join('\n  - ')}\n• Context: BMI ${assessment.bmi}, last sleep ${latestCheckIn?.sleepHours ?? '-'}h, ${weatherLine}`) +
      disclaimerNote
    );
  }

  if (wantsFood) {
    const mealSummary = assessment.nutritionPlan.mealSchedule
      .map((m) => `  - ${m.phase} (${m.timing}): ${m.items.join(', ')}`)
      .join('\n');
    return (
      (tr
        ? `🍲 Beslenme & Hidrasyon Rutini (VKİ ${assessment.bmi} · ${profile.weightKg} kg · ${currentAltitudeM}m):\n• Günlük enerji hedefi: ${assessment.nutritionPlan.dailyCaloriesMin}–${assessment.nutritionPlan.dailyCaloriesMax} kcal\n• Sıvı hedefi: ${assessment.nutritionPlan.hydrationTargetLiters} Litre/gün\n• Makro dengesi: %${assessment.nutritionPlan.carbPct} Karbonhidrat / %${assessment.nutritionPlan.proteinPct} Protein / %${assessment.nutritionPlan.fatPct} Yağ\n• Öğün Planı:\n${mealSummary}`
        : `🍲 Nutrition & Hydration Routine (BMI ${assessment.bmi} · ${profile.weightKg} kg · ${currentAltitudeM}m):\n• Daily energy target: ${assessment.nutritionPlan.dailyCaloriesMin}–${assessment.nutritionPlan.dailyCaloriesMax} kcal\n• Fluid target: ${assessment.nutritionPlan.hydrationTargetLiters} L/day\n• Macros: ${assessment.nutritionPlan.carbPct}% Carbs / ${assessment.nutritionPlan.proteinPct}% Protein / ${assessment.nutritionPlan.fatPct}% Fat\n• Meal Plan:\n${mealSummary}`) +
      disclaimerNote
    );
  }

  if (wantsAscent) {
    return (
      (tr
        ? `⛰️ İrtifa & Tempo Değerlendirmesi (${mountain.name} · ${currentAltitudeM}m):\n• Uyum Farkındalık Skoru: ${assessment.readinessScore}/100 (Efektif O₂: %${assessment.effectiveOxygenPct})\n• Geçmiş Tecrübe: En yüksek ${profile.maxPreviousAltitudeM}m (${profile.experienceLevel})\n• Değerlendirme:\n  - ${assessment.ascentGuidance.join('\n  - ')}\n• ${weatherLine}`
        : `⛰️ Ascent & Pacing Evaluation (${mountain.name} · ${currentAltitudeM}m):\n• Awareness Score: ${assessment.readinessScore}/100 (Effective O₂: ${assessment.effectiveOxygenPct}%)\n• Past Experience: Max ${profile.maxPreviousAltitudeM}m (${profile.experienceLevel})\n• Guidance:\n  - ${assessment.ascentGuidance.join('\n  - ')}\n• ${weatherLine}`) +
      disclaimerNote
    );
  }

  // Comprehensive summary
  const topFactors = assessment.factorBreakdown
    .slice(0, 4)
    .map((f) => `• ${f.label}: ${f.detail}`)
    .join('\n');

  return (
    (tr
      ? `📊 AccliMate Çoklu Parametre Özeti (${mountain.name} — ${currentAltitudeM}m):\n• Uyum Skoru: ${assessment.readinessScore}/100 | VKİ: ${assessment.bmi} | Semptom: ${assessment.symptomScore}/12\n• Biyometri: Nabız ${latestCheckIn?.heartRateBpm ?? profile.baselineRestingHr} bpm, SpO₂ %${latestCheckIn?.spo2Pct ?? profile.baselineSpo2}\n• ${weatherLine}\n\nÖne Çıkan Bulgular:\n${topFactors}\n\nÖzet Rutin: Bu gece ${assessment.sleepPlan.targetHoursMin}–${assessment.sleepPlan.targetHoursMax} saat uyku, günde ${assessment.nutritionPlan.hydrationTargetLiters} L sıvı ve ${assessment.nutritionPlan.dailyCaloriesMin}–${assessment.nutritionPlan.dailyCaloriesMax} kcal karbonhidrat ağırlıklı beslenme.`
      : `📊 AccliMate Multi-Parameter Summary (${mountain.name} — ${currentAltitudeM}m):\n• Readiness: ${assessment.readinessScore}/100 | BMI: ${assessment.bmi} | Symptoms: ${assessment.symptomScore}/12\n• Biometrics: HR ${latestCheckIn?.heartRateBpm ?? profile.baselineRestingHr} bpm, SpO₂ ${latestCheckIn?.spo2Pct ?? profile.baselineSpo2}%\n• ${weatherLine}\n\nKey Findings:\n${topFactors}\n\nRoutine Summary: Aim for ${assessment.sleepPlan.targetHoursMin}–${assessment.sleepPlan.targetHoursMax}h sleep tonight, ${assessment.nutritionPlan.hydrationTargetLiters} L fluids, and ${assessment.nutritionPlan.dailyCaloriesMin}–${assessment.nutritionPlan.dailyCaloriesMax} kcal carb-forward intake.`) +
    disclaimerNote
  );
}
