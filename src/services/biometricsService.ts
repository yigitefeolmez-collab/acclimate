import { Platform } from 'react-native';
import { Language, WearableProvider } from '../types/models';

export interface WearableSyncResult {
  success: boolean;
  providerUsed: WearableProvider;
  heartRateBpm?: number;
  spo2Pct?: number;
  sleepHours?: number;
  message: string;
  isSimulatedFallback: boolean;
}

export function getRecommendedWearableProvider(): WearableProvider {
  if (Platform.OS === 'android') return 'health_connect';
  if (Platform.OS === 'ios') return 'apple_health';
  return 'manual';
}

export function getWearableCapabilityNote(
  provider: WearableProvider,
  language: Language
): string {
  const tr = language === 'tr';
  if (provider === 'health_connect') {
    return tr
      ? 'Android Health Connect köprüsü EAS Development/Production APK build içinde native modülle aktif olur. Expo Go / Web ortamında hızlı örnek senkronizasyon veya manuel giriş kullanılır.'
      : 'Android Health Connect bridge activates inside EAS Development/Production builds. In Expo Go / Web, quick-sync demo or manual entry is used.';
  }
  if (provider === 'apple_health') {
    return tr
      ? 'Apple HealthKit köprüsü iOS EAS native build ile aktif olur. Expo Go / Web ortamında hızlı örnek senkronizasyon veya manuel giriş kullanılır.'
      : 'Apple HealthKit bridge activates in iOS EAS native builds. In Expo Go / Web, quick-sync demo or manual entry is used.';
  }
  return tr
    ? 'Manuel biyometri girişi modu aktif (akıllı saat veya parmak tipi pulse oksimetre ölçümlerinizi doğrudan girebilirsiniz).'
    : 'Manual biometric entry mode is active (enter measurements from your watch or fingertip pulse oximeter).';
}

export async function syncWearableBiometrics(
  provider: WearableProvider,
  altitudeM: number,
  baselineHr: number,
  language: Language
): Promise<WearableSyncResult> {
  const tr = language === 'tr';
  // Realistic altitude-adjusted snapshot so users can test wearable autofill in Expo Go / Web
  const hrLift = Math.round(Math.max(4, (altitudeM / 1000) * 4.5));
  const expectedSpo2 =
    altitudeM >= 4500 ? 82 : altitudeM >= 3500 ? 88 : altitudeM >= 2500 ? 92 : 97;

  return {
    success: true,
    providerUsed: provider,
    heartRateBpm: Math.min(125, baselineHr + hrLift),
    spo2Pct: expectedSpo2,
    sleepHours: altitudeM >= 3500 ? 6.5 : 7.5,
    isSimulatedFallback: true,
    message: tr
      ? `Örnek saat/sensör verisi dolduruldu (${altitudeM}m tahmini nabız ve SpO₂). Gerçek ölçümünüz varsa düzenleyebilirsiniz.`
      : `Sample wearable values populated (${altitudeM}m estimated HR & SpO₂). Adjust to match your actual sensor reading.`,
  };
}
