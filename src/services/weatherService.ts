import AsyncStorage from '@react-native-async-storage/async-storage';
import { Mountain, WeatherSnapshot } from '../types/models';

const CACHE_PREFIX = 'acclimate_weather_v1_';

export async function getCachedWeather(mountainId: string): Promise<WeatherSnapshot | null> {
  try {
    const raw = await AsyncStorage.getItem(`${CACHE_PREFIX}${mountainId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WeatherSnapshot;
    return { ...parsed, isCached: true };
  } catch {
    return null;
  }
}

export async function fetchMountainWeather(
  mountain: Mountain,
  altitudeOverrideM?: number
): Promise<WeatherSnapshot> {
  const elevation = Math.round(altitudeOverrideM ?? mountain.baseCampAltitudeM);
  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${mountain.latitude}` +
    `&longitude=${mountain.longitude}` +
    `&elevation=${elevation}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,surface_pressure,wind_speed_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,precipitation_probability_max,uv_index_max` +
    `&forecast_days=4&timezone=auto`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`Open-Meteo HTTP ${res.status}`);
    }

    const json = await res.json();
    const cur = json.current ?? {};
    const daily = json.daily ?? {};
    const times: string[] = Array.isArray(daily.time) ? daily.time : [];

    const dailyForecast = times.slice(0, 3).map((date, idx) => ({
      date,
      tempMin: Number(daily.temperature_2m_min?.[idx] ?? 0),
      tempMax: Number(daily.temperature_2m_max?.[idx] ?? 0),
      windMax: Number(daily.wind_speed_10m_max?.[idx] ?? 0),
      precipProb: Number(daily.precipitation_probability_max?.[idx] ?? 0),
      weatherCode: Number(daily.weather_code?.[idx] ?? 0),
    }));

    const snapshot: WeatherSnapshot = {
      fetchedAt: new Date().toISOString(),
      temperatureC: Number(cur.temperature_2m ?? 0),
      apparentTempC: Number(cur.apparent_temperature ?? cur.temperature_2m ?? 0),
      windSpeedKmh: Number(cur.wind_speed_10m ?? 0),
      humidityPct: Number(cur.relative_humidity_2m ?? 45),
      pressureHpa: Number(cur.surface_pressure ?? 700),
      precipitationMm: Number(cur.precipitation ?? 0),
      uvIndex: Number(daily.uv_index_max?.[0] ?? 6),
      weatherCode: Number(cur.weather_code ?? 0),
      elevationM: Number(json.elevation ?? elevation),
      isCached: false,
      dailyForecast,
    };

    await AsyncStorage.setItem(`${CACHE_PREFIX}${mountain.id}`, JSON.stringify(snapshot));
    return snapshot;
  } catch (err) {
    const cached = await getCachedWeather(mountain.id);
    if (cached) return cached;
    throw err;
  }
}
