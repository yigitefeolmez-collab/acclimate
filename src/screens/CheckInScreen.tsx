import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { DisclaimerBanner } from '../components/DisclaimerBanner';
import { TrendChart } from '../components/TrendChart';
import { useApp } from '../context/AppContext';
import { UI_TEXT } from '../i18n/translations';
import { syncWearableBiometrics } from '../services/biometricsService';
import { colors } from '../theme/colors';
import { SymptomLevel } from '../types/models';

export function CheckInScreen() {
  const {
    profile,
    currentAltitudeM,
    applyWatchBarometricSync,
    checkIns,
    latestCheckIn,
    addCheckIn,
    removeCheckIn,
    settings,
  } = useApp();
  const tabBarHeight = useBottomTabBarHeight();
  const lang = settings.language;
  const t = UI_TEXT[lang];
  const tr = lang === 'tr';

  const [altitudeStr, setAltitudeStr] = useState(String(currentAltitudeM));
  const [gainStr, setGainStr] = useState('350');
  const [hrStr, setHrStr] = useState(
    String(latestCheckIn?.heartRateBpm ?? profile.baselineRestingHr + 10)
  );
  const [spo2Str, setSpo2Str] = useState(String(latestCheckIn?.spo2Pct ?? 90));
  const [sleepStr, setSleepStr] = useState(String(latestCheckIn?.sleepHours ?? 7));
  const [sleepQuality, setSleepQuality] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [hydrationStr, setHydrationStr] = useState(
    String(latestCheckIn?.hydrationLiters ?? 3.0)
  );

  const [headache, setHeadache] = useState<SymptomLevel>(0);
  const [nausea, setNausea] = useState<SymptomLevel>(0);
  const [fatigue, setFatigue] = useState<SymptomLevel>(1);
  const [dizziness, setDizziness] = useState<SymptomLevel>(0);

  const [dyspneaAtRest, setDyspneaAtRest] = useState(false);
  const [ataxia, setAtaxia] = useState(false);
  const [confusion, setConfusion] = useState(false);
  const [feverOrChills, setFeverOrChills] = useState(false);
  const [respiratoryCold, setRespiratoryCold] = useState(false);
  const [bodyAches, setBodyAches] = useState(false);
  const [noRecentAscent48h, setNoRecentAscent48h] = useState(false);
  const [notes, setNotes] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSyncWearable = async () => {
    const alt = Number(altitudeStr) || currentAltitudeM;
    const res = await syncWearableBiometrics(
      settings.wearableProvider,
      alt,
      profile.baselineRestingHr,
      lang
    );
    if (res.heartRateBpm) setHrStr(String(res.heartRateBpm));
    if (res.spo2Pct) setSpo2Str(String(res.spo2Pct));
    if (res.sleepHours) setSleepStr(String(res.sleepHours));
    if (res.barometricAltitudeM !== undefined && res.barometricPressureHpa !== undefined) {
      applyWatchBarometricSync(res.barometricAltitudeM, res.barometricPressureHpa);
    }
    setFeedback(res.message);
  };

  const handleSave = () => {
    const altitudeM = Math.max(0, Math.min(8900, Number(altitudeStr) || currentAltitudeM));
    const ascentGain24hM = Math.max(0, Number(gainStr) || 0);
    const heartRateBpm = Math.max(35, Math.min(210, Number(hrStr) || 75));
    const spo2Pct = Math.max(45, Math.min(100, Number(spo2Str) || 90));
    const sleepHours = Math.max(0, Math.min(16, Number(sleepStr.replace(',', '.')) || 7));
    const hydrationLiters = Math.max(
      0,
      Math.min(10, Number(hydrationStr.replace(',', '.')) || 2.5)
    );

    addCheckIn({
      altitudeM,
      ascentGain24hM,
      heartRateBpm,
      spo2Pct,
      sleepHours,
      sleepQuality,
      hydrationLiters,
      symptoms: {
        headache,
        nausea,
        fatigue,
        dizziness,
        dyspneaAtRest,
        ataxia,
        confusion,
        feverOrChills,
        respiratoryCold,
        bodyAches,
        noRecentAscent48h,
      },
      notes: notes.trim() || undefined,
    });
    setNotes('');
    setFeedback(t.checkin.savedToast);
  };

  const renderSymptomSelector = (
    label: string,
    value: SymptomLevel,
    onChange: (val: SymptomLevel) => void
  ) => (
    <View style={styles.symptomRow}>
      <Text style={styles.symptomLabel}>{label}</Text>
      <View style={styles.levelGroup}>
        {([0, 1, 2, 3] as SymptomLevel[]).map((lvl) => {
          const active = value === lvl;
          const badgeColor =
            lvl === 0
              ? colors.emerald
              : lvl === 1
                ? colors.primary
                : lvl === 2
                  ? colors.amber
                  : colors.danger;
          return (
            <TouchableOpacity
              key={lvl}
              onPress={() => onChange(lvl)}
              style={[
                styles.levelBtn,
                active && { backgroundColor: badgeColor, borderColor: badgeColor },
              ]}
            >
              <Text style={[styles.levelBtnText, active && { color: colors.bg }]}>
                {lvl}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + 24 }]}
    >
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.cardTitle}>{t.checkin.title}</Text>
          <TouchableOpacity onPress={handleSyncWearable} style={styles.syncBtn}>
            <Ionicons name="watch" size={15} color={colors.emerald} />
            <Text style={styles.syncBtnText}>{t.checkin.syncWearable}</Text>
          </TouchableOpacity>
        </View>

        {feedback && (
          <View style={styles.feedbackBox}>
            <Ionicons name="checkmark-circle" size={16} color={colors.emerald} />
            <Text style={styles.feedbackText}>{feedback}</Text>
          </View>
        )}

        <View style={styles.inputGrid}>
          <View style={styles.inputCell}>
            <Text style={styles.inputLabel}>{t.checkin.altitudeLabel}</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={altitudeStr}
              onChangeText={setAltitudeStr}
              placeholderTextColor={colors.textMuted}
            />
          </View>
          <View style={styles.inputCell}>
            <Text style={styles.inputLabel}>{t.checkin.gainLabel}</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={gainStr}
              onChangeText={setGainStr}
              placeholderTextColor={colors.textMuted}
            />
          </View>
          <View style={styles.inputCell}>
            <Text style={styles.inputLabel}>{t.checkin.hrLabel}</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={hrStr}
              onChangeText={setHrStr}
              placeholderTextColor={colors.textMuted}
            />
          </View>
          <View style={styles.inputCell}>
            <Text style={styles.inputLabel}>{t.checkin.spo2Label}</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={spo2Str}
              onChangeText={setSpo2Str}
              placeholderTextColor={colors.textMuted}
            />
          </View>
          <View style={styles.inputCell}>
            <Text style={styles.inputLabel}>{t.checkin.sleepHoursLabel}</Text>
            <TextInput
              style={styles.input}
              keyboardType="decimal-pad"
              value={sleepStr}
              onChangeText={setSleepStr}
              placeholderTextColor={colors.textMuted}
            />
          </View>
          <View style={styles.inputCell}>
            <Text style={styles.inputLabel}>{t.checkin.hydrationLabel}</Text>
            <TextInput
              style={styles.input}
              keyboardType="decimal-pad"
              value={hydrationStr}
              onChangeText={setHydrationStr}
              placeholderTextColor={colors.textMuted}
            />
          </View>
        </View>

        <View style={styles.symptomRow}>
          <Text style={styles.inputLabel}>{t.checkin.sleepQualityLabel}</Text>
          <View style={styles.levelGroup}>
            {([1, 2, 3, 4, 5] as const).map((q) => (
              <TouchableOpacity
                key={q}
                onPress={() => setSleepQuality(q)}
                style={[
                  styles.levelBtn,
                  sleepQuality === q && {
                    backgroundColor: colors.primary,
                    borderColor: colors.primary,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.levelBtnText,
                    sleepQuality === q && { color: colors.bg },
                  ]}
                >
                  {q}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Text style={styles.subHeading}>{t.checkin.symptomsTitle}</Text>
        {renderSymptomSelector(t.checkin.headache, headache, setHeadache)}
        {renderSymptomSelector(t.checkin.nausea, nausea, setNausea)}
        {renderSymptomSelector(t.checkin.fatigue, fatigue, setFatigue)}
        {renderSymptomSelector(t.checkin.dizziness, dizziness, setDizziness)}

        <Text style={[styles.subHeading, { color: colors.danger }]}>
          {t.checkin.redFlagsTitle}
        </Text>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>{t.checkin.dyspnea}</Text>
          <Switch
            value={dyspneaAtRest}
            onValueChange={setDyspneaAtRest}
            trackColor={{ false: colors.border, true: colors.danger }}
          />
        </View>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>{t.checkin.ataxia}</Text>
          <Switch
            value={ataxia}
            onValueChange={setAtaxia}
            trackColor={{ false: colors.border, true: colors.danger }}
          />
        </View>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>{t.checkin.confusion}</Text>
          <Switch
            value={confusion}
            onValueChange={setConfusion}
            trackColor={{ false: colors.border, true: colors.danger }}
          />
        </View>

        <Text style={[styles.subHeading, { color: colors.amber }]}>
          {t.checkin.mimickerTitle}
        </Text>
        <Text style={{ color: colors.textSecondary, fontSize: 12, lineHeight: 17 }}>
          {t.checkin.mimickerHint}
        </Text>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>{t.checkin.feverOrChills}</Text>
          <Switch
            value={feverOrChills}
            onValueChange={setFeverOrChills}
            trackColor={{ false: colors.border, true: colors.amber }}
          />
        </View>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>{t.checkin.respiratoryCold}</Text>
          <Switch
            value={respiratoryCold}
            onValueChange={setRespiratoryCold}
            trackColor={{ false: colors.border, true: colors.amber }}
          />
        </View>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>{t.checkin.bodyAches}</Text>
          <Switch
            value={bodyAches}
            onValueChange={setBodyAches}
            trackColor={{ false: colors.border, true: colors.amber }}
          />
        </View>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>{t.checkin.noRecentAscent48h}</Text>
          <Switch
            value={noRecentAscent48h}
            onValueChange={setNoRecentAscent48h}
            trackColor={{ false: colors.border, true: colors.amber }}
          />
        </View>

        <TextInput
          style={[styles.input, { minHeight: 46 }]}
          value={notes}
          onChangeText={setNotes}
          placeholder={tr ? 'Kamp notu (isteğe bağlı)...' : 'Camp note (optional)...'}
          placeholderTextColor={colors.textMuted}
        />

        <TouchableOpacity onPress={handleSave} style={styles.saveBtn}>
          <Ionicons name="checkmark-done" size={18} color={colors.bg} />
          <Text style={styles.saveBtnText}>{t.checkin.saveBtn}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionHeading}>{t.checkin.trendsTitle}</Text>
      <TrendChart checkIns={checkIns} language={lang} />

      <Text style={styles.sectionHeading}>{t.checkin.historyTitle}</Text>
      {checkIns.length === 0 ? (
        <Text style={styles.emptyText}>{t.checkin.noHistory}</Text>
      ) : (
        [...checkIns].reverse().map((c) => {
          const score =
            c.symptoms.headache +
            c.symptoms.nausea +
            c.symptoms.fatigue +
            c.symptoms.dizziness;
          return (
            <View key={c.id} style={styles.historyCard}>
              <View style={styles.historyTop}>
                <Text style={styles.historyAlt}>
                  {c.altitudeM} m · SpO₂ %{c.spo2Pct} · {c.heartRateBpm} bpm
                </Text>
                <TouchableOpacity onPress={() => removeCheckIn(c.id)}>
                  <Ionicons name="trash-outline" size={17} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
              <Text style={styles.historyMeta}>
                {new Date(c.timestamp).toLocaleDateString()} · {tr ? 'Uyku' : 'Sleep'}:{' '}
                {c.sleepHours}s · {tr ? 'Semptom' : 'Symptoms'}: {score}/12
              </Text>
              {c.notes && <Text style={styles.historyNote}>{c.notes}</Text>}
            </View>
          );
        })
      )}

      <DisclaimerBanner language={lang} />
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
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  cardTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  syncBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.emeraldSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  syncBtnText: { color: colors.emerald, fontSize: 12, fontWeight: '700' },
  feedbackBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.emeraldSoft,
    padding: 10,
    borderRadius: 12,
  },
  feedbackText: { flex: 1, color: '#A7F3D0', fontSize: 12.5, fontWeight: '600' },
  inputGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  inputCell: {
    width: '48.2%',
    gap: 5,
  },
  inputLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  input: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  subHeading: {
    color: colors.primary,
    fontSize: 12.5,
    fontWeight: '800',
    marginTop: 4,
  },
  symptomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  symptomLabel: { flex: 1, color: colors.text, fontSize: 13.5, fontWeight: '600' },
  levelGroup: { flexDirection: 'row', gap: 6 },
  levelBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelBtnText: { color: colors.textSecondary, fontSize: 13, fontWeight: '800' },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.bg,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  switchLabel: { flex: 1, color: colors.text, fontSize: 13, fontWeight: '600' },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 4,
  },
  saveBtnText: { color: colors.bg, fontSize: 15, fontWeight: '800' },
  sectionHeading: {
    color: colors.textSecondary,
    fontSize: 12.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  emptyText: { color: colors.textMuted, fontSize: 13, textAlign: 'center', padding: 12 },
  historyCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  historyTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyAlt: { color: colors.text, fontSize: 14, fontWeight: '800' },
  historyMeta: { color: colors.textSecondary, fontSize: 12 },
  historyNote: { color: colors.textMuted, fontSize: 12, fontStyle: 'italic', marginTop: 2 },
});
