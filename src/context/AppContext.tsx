import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MOUNTAINS } from '../data/mountains';
import { evaluateAcclimatization } from '../engine/acclimatizationEngine';
import { getRecommendedWearableProvider } from '../services/biometricsService';
import { askAccliMateAi } from '../services/geminiService';
import { fetchMountainWeather, getCachedWeather } from '../services/weatherService';
import {
  AcclimatizationAssessment,
  AppSettings,
  ChatMessage,
  ClimberProfile,
  DailyCheckIn,
  Mountain,
  PastExpedition,
  WeatherSnapshot,
} from '../types/models';

const STORAGE_KEY = 'acclimate_app_state_v1';

const DEFAULT_PROFILE: ClimberProfile = {
  name: 'Dağcı',
  age: 29,
  heightCm: 176,
  weightKg: 73,
  baselineRestingHr: 62,
  baselineSpo2: 98,
  experienceLevel: 'intermediate',
  maxPreviousAltitudeM: 3917,
  priorAmsHistory: 'none',
  dietaryPreference: 'standard',
  pastExpeditions: [
    {
      id: 'exp-1',
      mountainName: 'Erciyes Dağı',
      maxAltitudeM: 3917,
      year: 2025,
      symptomSeverity: 'mild',
      notes: 'Kamp 1 gecesi hafif baş ağrısı, ertesi gün uyum sağlandı.',
    },
  ],
  healthSyncEnabled: false,
};

const DEFAULT_CHECKINS: DailyCheckIn[] = [
  {
    id: 'chk-1',
    timestamp: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
    altitudeM: 2200,
    ascentGain24hM: 400,
    heartRateBpm: 66,
    spo2Pct: 95,
    sleepHours: 7.5,
    sleepQuality: 4,
    hydrationLiters: 2.8,
    symptoms: {
      headache: 0,
      nausea: 0,
      fatigue: 1,
      dizziness: 0,
      dyspneaAtRest: false,
      ataxia: false,
      confusion: false,
    },
    notes: 'Doğubayazıt → Eli Köyü yaklaşımı, tempo rahat.',
  },
  {
    id: 'chk-2',
    timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    altitudeM: 3200,
    ascentGain24hM: 500,
    heartRateBpm: 74,
    spo2Pct: 90,
    sleepHours: 6.5,
    sleepQuality: 3,
    hydrationLiters: 3.1,
    symptoms: {
      headache: 1,
      nausea: 0,
      fatigue: 1,
      dizziness: 0,
      dyspneaAtRest: false,
      ataxia: false,
      confusion: false,
    },
    notes: 'Ana kamp (3200m) ilk gece, hafif şakak baskısı.',
  },
];

const DEFAULT_SETTINGS: AppSettings = {
  language: 'tr',
  disclaimerAcceptedAt: null,
  geminiApiKey: '',
  geminiModel: 'gemini-2.5-flash',
  wearableProvider: getRecommendedWearableProvider(),
};

interface PersistedState {
  profile: ClimberProfile;
  selectedMountainId: string;
  customMountains: Mountain[];
  currentAltitudeM: number;
  checkIns: DailyCheckIn[];
  chatHistory: ChatMessage[];
  routineCheckedIds: string[];
  waterConsumedLiters: number;
  settings: AppSettings;
}

interface AppContextValue {
  isHydrated: boolean;
  profile: ClimberProfile;
  selectedMountain: Mountain;
  allMountains: Mountain[];
  currentAltitudeM: number;
  weather: WeatherSnapshot | null;
  weatherLoading: boolean;
  weatherError: string | null;
  checkIns: DailyCheckIn[];
  latestCheckIn: DailyCheckIn | null;
  assessment: AcclimatizationAssessment;
  chatHistory: ChatMessage[];
  chatLoading: boolean;
  routineCheckedIds: string[];
  waterConsumedLiters: number;
  settings: AppSettings;
  acceptDisclaimer: () => void;
  updateProfile: (patch: Partial<ClimberProfile>) => void;
  addPastExpedition: (exp: Omit<PastExpedition, 'id'>) => void;
  removePastExpedition: (id: string) => void;
  selectMountain: (mountainId: string) => void;
  addCustomMountain: (mountain: Omit<Mountain, 'id' | 'isCustom'>) => void;
  setCurrentAltitudeM: (alt: number) => void;
  refreshWeather: () => Promise<void>;
  addCheckIn: (entry: Omit<DailyCheckIn, 'id' | 'timestamp'>) => void;
  removeCheckIn: (id: string) => void;
  sendChatMessage: (text: string) => Promise<void>;
  clearChat: () => void;
  toggleRoutineItem: (id: string) => void;
  addWaterLiters: (delta: number) => void;
  resetWaterLiters: () => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [profile, setProfile] = useState<ClimberProfile>(DEFAULT_PROFILE);
  const [selectedMountainId, setSelectedMountainId] = useState<string>(MOUNTAINS[0].id);
  const [customMountains, setCustomMountains] = useState<Mountain[]>([]);
  const [currentAltitudeM, setCurrentAltitudeMState] = useState<number>(
    MOUNTAINS[0].baseCampAltitudeM
  );
  const [checkIns, setCheckIns] = useState<DailyCheckIn[]>(DEFAULT_CHECKINS);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [routineCheckedIds, setRoutineCheckedIds] = useState<string[]>([]);
  const [waterConsumedLiters, setWaterConsumedLiters] = useState<number>(1.5);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [chatLoading, setChatLoading] = useState(false);

  const allMountains = useMemo(
    () => [...customMountains, ...MOUNTAINS],
    [customMountains]
  );

  const selectedMountain = useMemo(
    () => allMountains.find((m) => m.id === selectedMountainId) ?? MOUNTAINS[0],
    [allMountains, selectedMountainId]
  );

  const latestCheckIn = checkIns.length > 0 ? checkIns[checkIns.length - 1] : null;

  const assessment = useMemo(
    () =>
      evaluateAcclimatization(
        profile,
        selectedMountain,
        currentAltitudeM,
        weather,
        latestCheckIn,
        checkIns,
        settings.language
      ),
    [
      profile,
      selectedMountain,
      currentAltitudeM,
      weather,
      latestCheckIn,
      checkIns,
      settings.language,
    ]
  );

  // Hydrate from AsyncStorage
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          if (parsed.profile) setProfile(parsed.profile);
          if (parsed.selectedMountainId) setSelectedMountainId(parsed.selectedMountainId);
          if (parsed.customMountains) setCustomMountains(parsed.customMountains);
          if (typeof parsed.currentAltitudeM === 'number') {
            setCurrentAltitudeMState(parsed.currentAltitudeM);
          }
          if (Array.isArray(parsed.checkIns)) setCheckIns(parsed.checkIns);
          if (Array.isArray(parsed.chatHistory)) setChatHistory(parsed.chatHistory);
          if (Array.isArray(parsed.routineCheckedIds)) {
            setRoutineCheckedIds(parsed.routineCheckedIds);
          }
          if (typeof parsed.waterConsumedLiters === 'number') {
            setWaterConsumedLiters(parsed.waterConsumedLiters);
          }
          if (parsed.settings) {
            setSettings({ ...DEFAULT_SETTINGS, ...parsed.settings });
          }
        }
      } catch {
        // Use defaults
      } finally {
        setIsHydrated(true);
      }
    })();
  }, []);

  // Persist changes
  useEffect(() => {
    if (!isHydrated) return;
    const payload: PersistedState = {
      profile,
      selectedMountainId,
      customMountains,
      currentAltitudeM,
      checkIns,
      chatHistory,
      routineCheckedIds,
      waterConsumedLiters,
      settings,
    };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => {});
  }, [
    isHydrated,
    profile,
    selectedMountainId,
    customMountains,
    currentAltitudeM,
    checkIns,
    chatHistory,
    routineCheckedIds,
    waterConsumedLiters,
    settings,
  ]);

  // Fetch weather when mountain changes after hydration
  const refreshWeather = async () => {
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const snap = await fetchMountainWeather(selectedMountain, currentAltitudeM);
      setWeather(snap);
    } catch {
      const cached = await getCachedWeather(selectedMountain.id);
      if (cached) {
        setWeather(cached);
      } else {
        setWeatherError(
          settings.language === 'tr'
            ? 'Hava durumu alınamadı (çevrimdışı modda değerlendirme devam ediyor).'
            : 'Unable to fetch live weather (offline awareness engine remains active).'
        );
      }
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    if (!isHydrated) return;
    refreshWeather();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHydrated, selectedMountain.id]);

  const acceptDisclaimer = () => {
    setSettings((prev) => ({
      ...prev,
      disclaimerAcceptedAt: new Date().toISOString(),
    }));
  };

  const updateProfile = (patch: Partial<ClimberProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const addPastExpedition = (exp: Omit<PastExpedition, 'id'>) => {
    const newExp: PastExpedition = { ...exp, id: `exp-${Date.now()}` };
    setProfile((prev) => ({
      ...prev,
      maxPreviousAltitudeM: Math.max(prev.maxPreviousAltitudeM, exp.maxAltitudeM),
      pastExpeditions: [newExp, ...prev.pastExpeditions],
    }));
  };

  const removePastExpedition = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      pastExpeditions: prev.pastExpeditions.filter((e) => e.id !== id),
    }));
  };

  const selectMountain = (mountainId: string) => {
    const found = allMountains.find((m) => m.id === mountainId);
    if (!found) return;
    setSelectedMountainId(mountainId);
    setCurrentAltitudeMState(found.baseCampAltitudeM);
  };

  const addCustomMountain = (mountain: Omit<Mountain, 'id' | 'isCustom'>) => {
    const created: Mountain = {
      ...mountain,
      id: `custom-${Date.now()}`,
      isCustom: true,
    };
    setCustomMountains((prev) => [created, ...prev]);
    setSelectedMountainId(created.id);
    setCurrentAltitudeMState(created.baseCampAltitudeM);
  };

  const setCurrentAltitudeM = (alt: number) => {
    const clamped = Math.max(0, Math.min(8900, Math.round(alt)));
    setCurrentAltitudeMState(clamped);
  };

  const addCheckIn = (entry: Omit<DailyCheckIn, 'id' | 'timestamp'>) => {
    const record: DailyCheckIn = {
      ...entry,
      id: `chk-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    setCheckIns((prev) => [...prev, record]);
    setCurrentAltitudeMState(entry.altitudeM);
    setWaterConsumedLiters(entry.hydrationLiters);
  };

  const removeCheckIn = (id: string) => {
    setCheckIns((prev) => prev.filter((item) => item.id !== id));
  };

  const sendChatMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || chatLoading) return;

    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
      source: 'offline',
    };

    const nextHistory = [...chatHistory, userMsg];
    setChatHistory(nextHistory);
    setChatLoading(true);

    try {
      const reply = await askAccliMateAi({
        userMessage: trimmed,
        history: chatHistory,
        profile,
        mountain: selectedMountain,
        currentAltitudeM,
        weather,
        latestCheckIn,
        assessment,
        apiKey: settings.geminiApiKey,
        model: settings.geminiModel,
        language: settings.language,
      });

      const assistantMsg: ChatMessage = {
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        text: reply.text,
        timestamp: new Date().toISOString(),
        source: reply.source,
      };
      setChatHistory((prev) => [...prev, assistantMsg]);
    } finally {
      setChatLoading(false);
    }
  };

  const clearChat = () => setChatHistory([]);

  const toggleRoutineItem = (id: string) => {
    setRoutineCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const addWaterLiters = (delta: number) => {
    setWaterConsumedLiters((prev) =>
      Number(Math.max(0, Math.min(8, prev + delta)).toFixed(2))
    );
  };

  const resetWaterLiters = () => setWaterConsumedLiters(0);

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const resetDemoData = () => {
    setProfile(DEFAULT_PROFILE);
    setSelectedMountainId(MOUNTAINS[0].id);
    setCustomMountains([]);
    setCurrentAltitudeMState(MOUNTAINS[0].baseCampAltitudeM);
    setCheckIns(DEFAULT_CHECKINS);
    setChatHistory([]);
    setRoutineCheckedIds([]);
    setWaterConsumedLiters(1.5);
  };

  return (
    <AppContext.Provider
      value={{
        isHydrated,
        profile,
        selectedMountain,
        allMountains,
        currentAltitudeM,
        weather,
        weatherLoading,
        weatherError,
        checkIns,
        latestCheckIn,
        assessment,
        chatHistory,
        chatLoading,
        routineCheckedIds,
        waterConsumedLiters,
        settings,
        acceptDisclaimer,
        updateProfile,
        addPastExpedition,
        removePastExpedition,
        selectMountain,
        addCustomMountain,
        setCurrentAltitudeM,
        refreshWeather,
        addCheckIn,
        removeCheckIn,
        sendChatMessage,
        clearChat,
        toggleRoutineItem,
        addWaterLiters,
        resetWaterLiters,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
