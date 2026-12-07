import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DISCLAIMER_TEXT } from '../i18n/translations';
import { colors } from '../theme/colors';
import { Language } from '../types/models';

export function DisclaimerBanner({ language }: { language: Language }) {
  return (
    <View style={styles.container}>
      <Ionicons name="information-circle" size={16} color={colors.amber} />
      <Text style={styles.text}>{DISCLAIMER_TEXT[language].bannerShort}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.amberSoft,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.35)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  text: {
    flex: 1,
    color: '#FDE68A',
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
});
