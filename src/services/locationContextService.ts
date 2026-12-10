import { Platform } from 'react-native';
import * as Location from 'expo-location';
import { Barometer } from 'expo-sensors';
import { resolveLocationVerification } from '../engine/acclimatizationEngine';
import {
  Language,
  LocationContextSnapshot,
  LocationMode,
  Mountain,
} from '../types/models';

async function readSingleBarometerHpa(): Promise<number | undefined> {
  if (Platform.OS === 'web') return undefined;
  try {
    const available = await Barometer.isAvailableAsync();
    if (!available) return undefined;

    return await new Promise<number | undefined>((resolve) => {
      let settled = false;
      let sub: { remove: () => void } | null = null;
      const finish = (val: number | undefined) => {
        if (settled) return;
        settled = true;
        if (sub) sub.remove();
        resolve(val);
      };

      const timer = setTimeout(() => finish(undefined), 2500);
      Barometer.setUpdateInterval(300);
      sub = Barometer.addListener((data) => {
        clearTimeout(timer);
        finish(typeof data?.pressure === 'number' ? data.pressure : undefined);
      });
    });
  } catch {
    return undefined;
  }
}

async function readOfflineSatelliteGps(): Promise<{
  latitude?: number;
  longitude?: number;
  altitudeM?: number;
}> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return {};

    const pos = await Promise.race([
      Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      }),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 6000)),
    ]);

    const resolvedPos = pos ?? (await Location.getLastKnownPositionAsync());
    if (!resolvedPos?.coords) return {};

    return {
      latitude: Number(resolvedPos.coords.latitude.toFixed(4)),
      longitude: Number(resolvedPos.coords.longitude.toFixed(4)),
      altitudeM:
        typeof resolvedPos.coords.altitude === 'number' &&
        Number.isFinite(resolvedPos.coords.altitude)
          ? Math.max(0, Math.round(resolvedPos.coords.altitude))
          : undefined,
    };
  } catch {
    return {};
  }
}

export async function verifyLocationOffline(
  mode: LocationMode,
  selectedMountain: Mountain,
  allMountains: Mountain[],
  currentAltitudeM: number,
  language: Language
): Promise<LocationContextSnapshot> {
  const tr = language === 'tr';
  const [gps, pressureHpa] = await Promise.all([
    readOfflineSatelliteGps(),
    readSingleBarometerHpa(),
  ]);

  const hasGps = gps.latitude !== undefined && gps.longitude !== undefined;
  const hasBaro = pressureHpa !== undefined;
  const source: LocationContextSnapshot['source'] =
    hasGps && hasBaro ? 'gps_barometer' : hasGps ? 'gps' : hasBaro ? 'barometer' : 'manual';

  let note: string;
  if (hasGps && hasBaro) {
    note = tr
      ? 'Uydu GPS ve cihaz barometresi çevrimdışı okundu.'
      : 'Satellite GPS and device barometer read offline.';
  } else if (hasGps) {
    note = tr
      ? 'Uydu GPS konumu çevrimdışı okundu (barometre sensörü yok/kapalı).'
      : 'Satellite GPS read offline (barometer unavailable).';
  } else if (hasBaro) {
    note = tr
      ? 'Cihaz barometresi okundu (GPS izni yok veya kilitlenemedi).'
      : 'Device barometer read (GPS unavailable).';
  } else {
    note = tr
      ? 'Sensör verisi alınamadı; manuel konum modu kullanılıyor.'
      : 'No sensor signal available; using manual location mode.';
  }

  return resolveLocationVerification({
    mode,
    selectedMountain,
    allMountains,
    currentAltitudeM,
    gpsLatitude: gps.latitude,
    gpsLongitude: gps.longitude,
    gpsAltitudeM: gps.altitudeM,
    barometricPressureHpa: pressureHpa,
    source,
    checkedAt: new Date().toISOString(),
    note,
  });
}
