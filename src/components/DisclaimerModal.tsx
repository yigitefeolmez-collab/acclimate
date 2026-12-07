import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DISCLAIMER_TEXT } from '../i18n/translations';
import { colors } from '../theme/colors';
import { Language } from '../types/models';

interface DisclaimerModalProps {
  visible: boolean;
  language: Language;
  onToggleLanguage: (lang: Language) => void;
  onAccept: () => void;
  allowCloseOnly?: boolean;
  onClose?: () => void;
}

export function DisclaimerModal({
  visible,
  language,
  onToggleLanguage,
  onAccept,
  allowCloseOnly = false,
  onClose,
}: DisclaimerModalProps) {
  const [checked, setChecked] = useState(allowCloseOnly);
  const copy = DISCLAIMER_TEXT[language];

  return (
    <Modal visible={visible} animationType="fade" transparent={false}>
      <View style={styles.root}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.topRow}>
            <View style={styles.brandBadge}>
              <Ionicons name="triangle" size={18} color={colors.primary} />
              <Text style={styles.brandText}>AccliMate</Text>
            </View>
            <View style={styles.langSwitch}>
              {(['tr', 'en'] as Language[]).map((lang) => (
                <TouchableOpacity
                  key={lang}
                  onPress={() => onToggleLanguage(lang)}
                  style={[styles.langPill, language === lang && styles.langPillActive]}
                >
                  <Text
                    style={[
                      styles.langPillText,
                      language === lang && styles.langPillTextActive,
                    ]}
                  >
                    {lang.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.iconCircle}>
              <Ionicons name="shield-checkmark" size={32} color={colors.amber} />
            </View>
            <Text style={styles.subtitle}>{copy.subtitle}</Text>
            <Text style={styles.title}>{copy.title}</Text>
            <Text style={styles.body}>{copy.body}</Text>

            {!allowCloseOnly && (
              <Pressable
                onPress={() => setChecked((v) => !v)}
                style={[styles.checkboxRow, checked && styles.checkboxRowChecked]}
              >
                <View style={[styles.checkbox, checked && styles.checkboxActive]}>
                  {checked && <Ionicons name="checkmark" size={16} color={colors.bg} />}
                </View>
                <Text style={styles.checkboxLabel}>{copy.checkbox}</Text>
              </Pressable>
            )}

            <TouchableOpacity
              disabled={!allowCloseOnly && !checked}
              onPress={allowCloseOnly && onClose ? onClose : onAccept}
              style={[
                styles.continueBtn,
                !allowCloseOnly && !checked && styles.continueBtnDisabled,
              ]}
            >
              <Text style={styles.continueText}>
                {allowCloseOnly
                  ? language === 'tr'
                    ? 'Kapat'
                    : 'Close'
                  : copy.continueBtn}
              </Text>
              <Ionicons name="arrow-forward" size={18} color={colors.bg} />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
    maxWidth: 580,
    width: '100%',
    alignSelf: 'center',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  brandText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  langSwitch: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 3,
  },
  langPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  langPillActive: {
    backgroundColor: colors.primary,
  },
  langPillText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  langPillTextActive: {
    color: colors.bg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.amberSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  subtitle: {
    color: colors.amber,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.1,
    marginBottom: 6,
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 14,
  },
  body: {
    color: colors.textSecondary,
    fontSize: 14.5,
    lineHeight: 22,
    marginBottom: 20,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: colors.surfaceElevated,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 20,
  },
  checkboxRowChecked: {
    borderColor: colors.emerald,
    backgroundColor: colors.emeraldSoft,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxActive: {
    backgroundColor: colors.emerald,
    borderColor: colors.emerald,
  },
  checkboxLabel: {
    flex: 1,
    color: colors.text,
    fontSize: 13.5,
    lineHeight: 20,
    fontWeight: '600',
  },
  continueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    paddingVertical: 15,
    borderRadius: 14,
  },
  continueBtnDisabled: {
    opacity: 0.4,
  },
  continueText: {
    color: colors.bg,
    fontSize: 15,
    fontWeight: '800',
  },
});
