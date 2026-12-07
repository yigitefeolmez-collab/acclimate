import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { DisclaimerModal } from '../components/DisclaimerModal';
import { useApp } from '../context/AppContext';
import { UI_TEXT } from '../i18n/translations';
import { getWearableCapabilityNote } from '../services/biometricsService';
import { colors } from '../theme/colors';
import {
  DietaryPreference,
  ExperienceLevel,
  Language,
  PriorAmsHistory,
  WearableProvider,
} from '../types/models';

export function ProfileScreen() {
  const {
    profile,
    updateProfile,
    addPastExpedition,
    removePastExpedition,
    allMountains,
    selectedMountain,
    selectMountain,
    addCustomMountain,
    assessment,
    settings,
    updateSettings,
    resetDemoData,
  } = useApp();
  const tabBarHeight = useBottomTabBarHeight();
  const lang = settings.language;
  const t = UI_TEXT[lang];
  const tr = lang === 'tr';

  const [mountainSearch, setMountainSearch] = useState('');
  const [newExpName, setNewExpName] = useState('');
  const [newExpAlt, setNewExpAlt] = useState('');
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [showDisclaimerModal, setShowDisclaimerModal] = useState(false);

  const filteredMountains = allMountains.filter((m) => {
    const q = mountainSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      m.country.toLowerCase().includes(q) ||
      m.region.toLowerCase().includes(q)
    );
  });

  const handleUseGpsMountain = async () => {
    try {
      setGpsStatus(tr ? 'Konum alınıyor...' : 'Fetching GPS location...');
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setGpsStatus(
          tr
            ? 'Konum izni verilmedi. Listeden bir dağ seçebilirsiniz.'
            : 'Location permission denied. Choose a mountain from the list.'
        );
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      const alt = Math.round(pos.coords.altitude ?? 2500);
      addCustomMountain({
        name: tr ? 'GPS Konumum (Özel Bölge)' : 'My GPS Location (Custom)',
        region: `${pos.coords.latitude.toFixed(2)}°, ${pos.coords.longitude.toFixed(2)}°`,
        country: 'GPS',
        latitude: Number(pos.coords.latitude.toFixed(4)),
        longitude: Number(pos.coords.longitude.toFixed(4)),
        summitAltitudeM: Math.max(alt + 800, 3500),
        baseCampAltitudeM: Math.max(0, alt),
        typicalDays: 3,
      });
      setGpsStatus(
        tr
          ? `GPS konumu aktif dağ olarak eklendi (${alt}m).`
          : `GPS location added as active mountain (${alt}m).`
      );
    } catch {
      setGpsStatus(
        tr
          ? 'GPS okunamadı (emülatör veya tarayıcıda konum kapalı olabilir).'
          : 'Unable to read GPS coordinates.'
      );
    }
  };

  const handleAddExpedition = () => {
    const alt = Number(newExpAlt);
    if (!newExpName.trim() || !alt) return;
    addPastExpedition({
      mountainName: newExpName.trim(),
      maxAltitudeM: alt,
      year: new Date().getFullYear(),
      symptomSeverity: 'none',
    });
    setNewExpName('');
    setNewExpAlt('');
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + 24 }]}
    >
      {/* Biometrics & BMI */}
      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Text style={styles.cardTitle}>{t.profile.biometricsSection}</Text>
          <View style={styles.bmiPill}>
            <Text style={styles.bmiPillText}>
              VKİ: {assessment.bmi} · {t.bmiCategories[assessment.bmiCategory]}
            </Text>
          </View>
        </View>

        <View style={styles.inputGrid}>
          <View style={styles.inputCell}>
            <Text style={styles.label}>{t.profile.name}</Text>
            <TextInput
              style={styles.input}
              value={profile.name}
              onChangeText={(v) => updateProfile({ name: v })}
            />
          </View>
          <View style={styles.inputCell}>
            <Text style={styles.label}>{t.profile.age}</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={String(profile.age)}
              onChangeText={(v) => updateProfile({ age: Number(v) || 18 })}
            />
          </View>
          <View style={styles.inputCell}>
            <Text style={styles.label}>{t.profile.height}</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={String(profile.heightCm)}
              onChangeText={(v) => updateProfile({ heightCm: Number(v) || 170 })}
            />
          </View>
          <View style={styles.inputCell}>
            <Text style={styles.label}>{t.profile.weight}</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={String(profile.weightKg)}
              onChangeText={(v) => updateProfile({ weightKg: Number(v) || 70 })}
            />
          </View>
          <View style={styles.inputCell}>
            <Text style={styles.label}>{t.profile.baseHr}</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={String(profile.baselineRestingHr)}
              onChangeText={(v) =>
                updateProfile({ baselineRestingHr: Number(v) || 60 })
              }
            />
          </View>
          <View style={styles.inputCell}>
            <Text style={styles.label}>{t.profile.baseSpo2}</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={String(profile.baselineSpo2)}
              onChangeText={(v) => updateProfile({ baselineSpo2: Number(v) || 98 })}
            />
          </View>
        </View>

        <Text style={styles.label}>{t.profile.diet}</Text>
        <View style={styles.chipWrap}>
          {(
            ['standard', 'vegetarian', 'vegan', 'gluten_free', 'high_protein'] as DietaryPreference[]
          ).map((diet) => (
            <TouchableOpacity
              key={diet}
              onPress={() => updateProfile({ dietaryPreference: diet })}
              style={[
                styles.chip,
                profile.dietaryPreference === diet && styles.chipActive,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  profile.dietaryPreference === diet && styles.chipTextActive,
                ]}
              >
                {t.dietLabels[diet]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Past Altitude Experience */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t.profile.experienceSection}</Text>

        <Text style={styles.label}>{t.profile.expLevel}</Text>
        <View style={styles.chipWrap}>
          {(
            ['beginner', 'intermediate', 'advanced', 'extreme'] as ExperienceLevel[]
          ).map((lvl) => (
            <TouchableOpacity
              key={lvl}
              onPress={() => updateProfile({ experienceLevel: lvl })}
              style={[
                styles.chip,
                profile.experienceLevel === lvl && styles.chipActive,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  profile.experienceLevel === lvl && styles.chipTextActive,
                ]}
              >
                {t.experienceLabels[lvl]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.inputGrid}>
          <View style={styles.inputCell}>
            <Text style={styles.label}>{t.profile.maxAlt}</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={String(profile.maxPreviousAltitudeM)}
              onChangeText={(v) =>
                updateProfile({ maxPreviousAltitudeM: Number(v) || 0 })
              }
            />
          </View>
          <View style={styles.inputCell}>
            <Text style={styles.label}>{t.profile.priorAms}</Text>
            <View style={styles.chipWrap}>
              {(['none', 'mild', 'moderate_severe'] as PriorAmsHistory[]).map((h) => (
                <TouchableOpacity
                  key={h}
                  onPress={() => updateProfile({ priorAmsHistory: h })}
                  style={[
                    styles.miniChip,
                    profile.priorAmsHistory === h && styles.chipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      profile.priorAmsHistory === h && styles.chipTextActive,
                    ]}
                  >
                    {h === 'none'
                      ? tr
                        ? 'Yok'
                        : 'None'
                      : h === 'mild'
                        ? tr
                          ? 'Hafif'
                          : 'Mild'
                        : tr
                          ? 'Orta+'
                          : 'Mod+'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {profile.pastExpeditions.map((exp) => (
          <View key={exp.id} style={styles.expRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.expName}>
                {exp.mountainName} · {exp.maxAltitudeM} m
              </Text>
              <Text style={styles.expMeta}>{exp.year}</Text>
            </View>
            <TouchableOpacity onPress={() => removePastExpedition(exp.id)}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
        ))}

        <View style={styles.addRow}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            value={newExpName}
            onChangeText={setNewExpName}
            placeholder={tr ? 'Dağ adı (örn. Kaçkar)' : 'Peak name'}
            placeholderTextColor={colors.textMuted}
          />
          <TextInput
            style={[styles.input, { width: 88 }]}
            value={newExpAlt}
            onChangeText={setNewExpAlt}
            keyboardType="numeric"
            placeholder="m"
            placeholderTextColor={colors.textMuted}
          />
          <TouchableOpacity onPress={handleAddExpedition} style={styles.addBtn}>
            <Ionicons name="add" size={20} color={colors.bg} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Mountain & Location Selector */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t.profile.mountainSection}</Text>
        <TouchableOpacity onPress={handleUseGpsMountain} style={styles.gpsBtn}>
          <Ionicons name="navigate" size={16} color={colors.primary} />
          <Text style={styles.gpsBtnText}>{t.profile.useGps}</Text>
        </TouchableOpacity>
        {gpsStatus && <Text style={styles.helperText}>{gpsStatus}</Text>}

        <TextInput
          style={styles.input}
          value={mountainSearch}
          onChangeText={setMountainSearch}
          placeholder={tr ? 'Dağ veya ülke ara (örn. Ağrı, Mont Blanc)...' : 'Search peak or country...'}
          placeholderTextColor={colors.textMuted}
        />

        <View style={styles.mountainList}>
          {filteredMountains.map((m) => {
            const active = m.id === selectedMountain.id;
            return (
              <TouchableOpacity
                key={m.id}
                onPress={() => selectMountain(m.id)}
                style={[styles.mountainItem, active && styles.mountainItemActive]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.mountainTitle}>{m.name}</Text>
                  <Text style={styles.mountainMeta}>
                    {m.region}, {m.country} · {tr ? 'Zirve' : 'Summit'} {m.summitAltitudeM}m
                  </Text>
                </View>
                {active && (
                  <Ionicons name="checkmark-circle" size={20} color={colors.emerald} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Wearable & Health Integration */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t.profile.wearableSection}</Text>
        <View style={styles.chipWrap}>
          {(
            [
              { key: 'health_connect', label: 'Health Connect (Android)' },
              { key: 'apple_health', label: 'Apple Health (iOS)' },
              { key: 'manual', label: tr ? 'Manuel Giriş' : 'Manual Entry' },
            ] as Array<{ key: WearableProvider; label: string }>
          ).map((p) => (
            <TouchableOpacity
              key={p.key}
              onPress={() => updateSettings({ wearableProvider: p.key })}
              style={[
                styles.chip,
                settings.wearableProvider === p.key && styles.chipActive,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  settings.wearableProvider === p.key && styles.chipTextActive,
                ]}
              >
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.helperText}>
          {getWearableCapabilityNote(settings.wearableProvider, lang)}
        </Text>
      </View>

      {/* AI & App Settings */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t.profile.aiSection}</Text>

        <Text style={styles.label}>{t.profile.languageLabel}</Text>
        <View style={styles.chipWrap}>
          {(['tr', 'en'] as Language[]).map((l) => (
            <TouchableOpacity
              key={l}
              onPress={() => updateSettings({ language: l })}
              style={[styles.chip, settings.language === l && styles.chipActive]}
            >
              <Text
                style={[
                  styles.chipText,
                  settings.language === l && styles.chipTextActive,
                ]}
              >
                {l === 'tr' ? 'Türkçe' : 'English'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>{t.profile.apiKeyLabel}</Text>
        <TextInput
          style={styles.input}
          value={settings.geminiApiKey}
          onChangeText={(v) => updateSettings({ geminiApiKey: v })}
          placeholder="AIza..."
          placeholderTextColor={colors.textMuted}
          secureTextEntry
          autoCapitalize="none"
        />
        <Text style={styles.helperText}>{t.profile.apiKeyHint}</Text>

        <TouchableOpacity
          onPress={() => setShowDisclaimerModal(true)}
          style={styles.outlineBtn}
        >
          <Ionicons name="shield-checkmark" size={16} color={colors.amber} />
          <Text style={styles.outlineBtnText}>{t.profile.viewDisclaimer}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={resetDemoData} style={styles.resetBtn}>
          <Text style={styles.resetBtnText}>{t.profile.resetDemo}</Text>
        </TouchableOpacity>
      </View>

      <DisclaimerModal
        visible={showDisclaimerModal}
        language={lang}
        onToggleLanguage={(l) => updateSettings({ language: l })}
        onAccept={() => setShowDisclaimerModal(false)}
        allowCloseOnly
        onClose={() => setShowDisclaimerModal(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 14 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 11,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  cardTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  bmiPill: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  bmiPillText: { color: colors.primary, fontSize: 11.5, fontWeight: '700' },
  inputGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  inputCell: { width: '48.2%', gap: 4 },
  label: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  input: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    color: colors.text,
    fontSize: 13.5,
    fontWeight: '700',
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  miniChip: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  chipText: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  chipTextActive: { color: colors.primary },
  expRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bg,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  expName: { color: colors.text, fontSize: 13, fontWeight: '700' },
  expMeta: { color: colors.textMuted, fontSize: 11.5 },
  addRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.emerald,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: colors.primarySoft,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
  },
  gpsBtnText: { color: colors.primary, fontSize: 13, fontWeight: '800' },
  helperText: { color: colors.textSecondary, fontSize: 12, lineHeight: 17 },
  mountainList: { gap: 7 },
  mountainItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bg,
    padding: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  mountainItemActive: {
    borderColor: colors.emerald,
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
  },
  mountainTitle: { color: colors.text, fontSize: 13.5, fontWeight: '800' },
  mountainMeta: { color: colors.textSecondary, fontSize: 11.5, marginTop: 2 },
  outlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.45)',
    backgroundColor: colors.amberSoft,
  },
  outlineBtnText: { color: '#FDE68A', fontSize: 13, fontWeight: '700' },
  resetBtn: {
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  resetBtnText: { color: colors.textMuted, fontSize: 12.5, fontWeight: '700' },
});
