import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { DisclaimerBanner } from '../components/DisclaimerBanner';
import { useApp } from '../context/AppContext';
import { UI_TEXT } from '../i18n/translations';
import { colors } from '../theme/colors';

export function AiCoachScreen() {
  const {
    profile,
    selectedMountain,
    currentAltitudeM,
    locationContext,
    weather,
    latestCheckIn,
    assessment,
    chatHistory,
    chatLoading,
    sendChatMessage,
    clearChat,
    settings,
  } = useApp();
  const tabBarHeight = useBottomTabBarHeight();
  const [input, setInput] = useState('');
  const [showContext, setShowContext] = useState(false);

  const lang = settings.language;
  const t = UI_TEXT[lang];
  const tr = lang === 'tr';

  const hasGeminiKey = Boolean(
    settings.geminiApiKey.trim() ||
      (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_GEMINI_API_KEY)
  );

  const handleSend = async (customText?: string) => {
    const msg = (customText ?? input).trim();
    if (!msg) return;
    if (!customText) setInput('');
    await sendChatMessage(msg);
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={80}
    >
      <View style={[styles.container, { paddingBottom: tabBarHeight + 8 }]}>
        {/* Top Banner & Mode Strip */}
        <View style={styles.topSection}>
          <DisclaimerBanner language={lang} />
          <View style={styles.modeRow}>
            <View
              style={[
                styles.modePill,
                {
                  backgroundColor: hasGeminiKey
                    ? colors.emeraldSoft
                    : colors.primarySoft,
                },
              ]}
            >
              <Ionicons
                name={hasGeminiKey ? 'sparkles' : 'hardware-chip'}
                size={14}
                color={hasGeminiKey ? colors.emerald : colors.primary}
              />
              <Text
                style={[
                  styles.modeText,
                  { color: hasGeminiKey ? colors.emerald : colors.primary },
                ]}
              >
                {hasGeminiKey ? t.ai.modeGemini : t.ai.modeOffline}
              </Text>
            </View>

            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <TouchableOpacity onPress={() => setShowContext((v) => !v)}>
                <Text style={styles.linkText}>
                  {showContext ? (tr ? 'Bağlamı Gizle' : 'Hide Context') : tr ? 'Bağlam' : 'Context'}
                </Text>
              </TouchableOpacity>
              {chatHistory.length > 0 && (
                <TouchableOpacity onPress={clearChat}>
                  <Text style={[styles.linkText, { color: colors.textMuted }]}>
                    {t.ai.clearChat}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {showContext && (
            <View style={styles.contextBox}>
              <Text style={styles.contextTitle}>{t.ai.contextToggle}</Text>
              <Text style={styles.contextLine}>
                • {selectedMountain.name} ({currentAltitudeM}m · %
                {assessment.effectiveOxygenPct} O₂)
              </Text>
              <Text style={styles.contextLine}>
                • VKİ: {assessment.bmi} · {tr ? 'Deneyim' : 'Exp'}: {profile.maxPreviousAltitudeM}m
              </Text>
              <Text style={styles.contextLine}>
                • {tr ? 'Hava' : 'Weather'}:{' '}
                {weather
                  ? `${Math.round(weather.temperatureC)}°C, ${Math.round(weather.windSpeedKmh)} km/s`
                  : '-'}
              </Text>
              <Text style={styles.contextLine}>
                • {tr ? 'Son Biyometri' : 'Biometrics'}: SpO₂ %
                {latestCheckIn?.spo2Pct ?? profile.baselineSpo2} ·{' '}
                {latestCheckIn?.heartRateBpm ?? profile.baselineRestingHr} bpm ·{' '}
                {tr ? 'Semptom' : 'Sym'} {assessment.symptomScore}/12
              </Text>
              <Text style={styles.contextLine}>
                • {tr ? 'Konum Doğrulama' : 'Location'}:{' '}
                {t.dashboard.verificationLabels[locationContext.verificationStatus]}
                {locationContext.resolvedAltitudeM !== undefined
                  ? ` (~${locationContext.resolvedAltitudeM}m)`
                  : ''}
                {assessment.nonAltitudeFlagCount > 0
                  ? ` · ${tr ? 'Grip/İrtifa-dışı işaret' : 'Non-alt flags'}: ${assessment.nonAltitudeFlagCount}`
                  : ''}
              </Text>
            </View>
          )}
        </View>

        {/* Chat Thread */}
        <ScrollView
          style={styles.chatScroll}
          contentContainerStyle={styles.chatContent}
        >
          {chatHistory.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.botAvatar}>
                <Ionicons name="sparkles" size={26} color={colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>
                {tr
                  ? 'AccliMate Yapay Zeka Botuna Sor'
                  : 'Ask AccliMate AI Companion'}
              </Text>
              <Text style={styles.emptySub}>
                {tr
                  ? 'VKİ, geçmiş irtifa deneyimin, dağ hava durumu ve son semptom/biyometri verilerin otomatik olarak değerlendirmeye dahil edilir.'
                  : 'Your BMI, past altitude history, mountain weather, and latest biometrics/symptoms are automatically included in every answer.'}
              </Text>

              <View style={styles.quickList}>
                {t.ai.quickPrompts.map((q, idx) => (
                  <TouchableOpacity
                    key={idx}
                    onPress={() => handleSend(q)}
                    style={styles.quickChip}
                  >
                    <Ionicons name="chatbubble-ellipses-outline" size={14} color={colors.primary} />
                    <Text style={styles.quickChipText}>{q}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : (
            chatHistory.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <View
                  key={msg.id}
                  style={[
                    styles.bubble,
                    isUser ? styles.userBubble : styles.botBubble,
                  ]}
                >
                  {!isUser && (
                    <Text style={styles.sourceTag}>
                      {msg.source === 'gemini' ? 'Gemini AI' : 'Offline Motor'}
                    </Text>
                  )}
                  <Text style={isUser ? styles.userText : styles.botText}>{msg.text}</Text>
                </View>
              );
            })
          )}

          {chatLoading && (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={styles.loadingText}>
                {tr ? 'Parametreler değerlendiriliyor...' : 'Evaluating parameters...'}
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Input Composer */}
        <View style={styles.composer}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder={t.ai.placeholder}
            placeholderTextColor={colors.textMuted}
            multiline
            maxLength={600}
          />
          <TouchableOpacity
            onPress={() => handleSend()}
            disabled={chatLoading || !input.trim()}
            style={[
              styles.sendBtn,
              (!input.trim() || chatLoading) && { opacity: 0.45 },
            ]}
          >
            <Ionicons name="send" size={18} color={colors.bg} />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, paddingHorizontal: 14, paddingTop: 12 },
  topSection: { gap: 8, marginBottom: 8 },
  modeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  modeText: { fontSize: 11.5, fontWeight: '700' },
  linkText: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  contextBox: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 3,
  },
  contextTitle: { color: colors.text, fontSize: 12, fontWeight: '800', marginBottom: 2 },
  contextLine: { color: colors.textSecondary, fontSize: 11.5 },
  chatScroll: { flex: 1 },
  chatContent: { paddingVertical: 10, gap: 10 },
  emptyState: { alignItems: 'center', paddingVertical: 14, gap: 10 },
  botAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { color: colors.text, fontSize: 17, fontWeight: '800', textAlign: 'center' },
  emptySub: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    paddingHorizontal: 12,
  },
  quickList: { width: '100%', gap: 8, marginTop: 6 },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickChipText: { flex: 1, color: colors.text, fontSize: 13, fontWeight: '600' },
  bubble: {
    maxWidth: '88%',
    padding: 13,
    borderRadius: 18,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  botBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 4,
    gap: 5,
  },
  sourceTag: {
    color: colors.emerald,
    fontSize: 10.5,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  userText: { color: colors.bg, fontSize: 14, fontWeight: '600', lineHeight: 20 },
  botText: { color: colors.text, fontSize: 13.8, lineHeight: 21 },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 },
  loadingText: { color: colors.textSecondary, fontSize: 12.5 },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingTop: 8,
  },
  input: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: colors.text,
    fontSize: 14,
    maxHeight: 100,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
