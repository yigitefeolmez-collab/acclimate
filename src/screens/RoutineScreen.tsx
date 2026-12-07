import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { DisclaimerBanner } from '../components/DisclaimerBanner';
import { useApp } from '../context/AppContext';
import { UI_TEXT } from '../i18n/translations';
import { colors } from '../theme/colors';

export function RoutineScreen() {
  const {
    assessment,
    routineCheckedIds,
    toggleRoutineItem,
    waterConsumedLiters,
    addWaterLiters,
    resetWaterLiters,
    settings,
  } = useApp();
  const tabBarHeight = useBottomTabBarHeight();
  const lang = settings.language;
  const t = UI_TEXT[lang];
  const tr = lang === 'tr';

  const { sleepPlan, nutritionPlan, ascentGuidance } = assessment;
  const waterPct = Math.min(
    100,
    Math.round((waterConsumedLiters / Math.max(0.5, nutritionPlan.hydrationTargetLiters)) * 100)
  );

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + 24 }]}
    >
      {/* Sleep Routine Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconBox, { backgroundColor: 'rgba(167, 139, 250, 0.16)' }]}>
            <Ionicons name="moon" size={20} color="#A78BFA" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{t.routine.sleepCard}</Text>
            <Text style={styles.cardSub}>{sleepPlan.scheduleSuggestion}</Text>
          </View>
        </View>

        <View style={styles.highlightRow}>
          <Text style={styles.highlightLabel}>{t.routine.sleepRange}</Text>
          <Text style={[styles.highlightVal, { color: '#C4B5FD' }]}>
            {sleepPlan.targetHoursMin} – {sleepPlan.targetHoursMax} {tr ? 'saat' : 'hrs'}
          </Text>
        </View>

        {sleepPlan.priorityTips.map((tip, idx) => {
          const itemId = `sleep-${idx}`;
          const checked = routineCheckedIds.includes(itemId);
          return (
            <TouchableOpacity
              key={itemId}
              onPress={() => toggleRoutineItem(itemId)}
              style={[styles.checkItem, checked && styles.checkItemDone]}
            >
              <Ionicons
                name={checked ? 'checkbox' : 'square-outline'}
                size={20}
                color={checked ? colors.emerald : colors.textMuted}
              />
              <Text style={[styles.checkText, checked && styles.checkTextDone]}>{tip}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Nutrition & Hydration Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconBox, { backgroundColor: colors.amberSoft }]}>
            <Ionicons name="restaurant" size={20} color={colors.amber} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{t.routine.nutritionCard}</Text>
            <Text style={styles.cardSub}>
              {tr ? 'VKİ, irtifa ve soğuk stresine göre ölçeklendi' : 'Scaled by BMI, altitude & cold stress'}
            </Text>
          </View>
        </View>

        <View style={styles.statsSplit}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>{t.routine.calories}</Text>
            <Text style={styles.statVal}>
              {nutritionPlan.dailyCaloriesMin}–{nutritionPlan.dailyCaloriesMax}
            </Text>
            <Text style={styles.statUnit}>kcal / {tr ? 'gün' : 'day'}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>{t.routine.hydration}</Text>
            <Text style={[styles.statVal, { color: colors.primary }]}>
              {waterConsumedLiters.toFixed(1)} / {nutritionPlan.hydrationTargetLiters} L
            </Text>
            <Text style={styles.statUnit}>%{waterPct} {tr ? 'tamamlandı' : 'complete'}</Text>
          </View>
        </View>

        {/* Interactive Water Progress */}
        <View style={styles.waterBarBg}>
          <View style={[styles.waterBarFill, { width: `${waterPct}%` }]} />
        </View>
        <View style={styles.waterBtnRow}>
          <TouchableOpacity
            onPress={() => addWaterLiters(0.25)}
            style={styles.waterBtn}
          >
            <Text style={styles.waterBtnText}>+250 ml</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => addWaterLiters(0.5)}
            style={styles.waterBtn}
          >
            <Text style={styles.waterBtnText}>+500 ml</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={resetWaterLiters} style={styles.waterResetBtn}>
            <Ionicons name="refresh" size={15} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Macro Split Bar */}
        <Text style={styles.subHeading}>{t.routine.macros}</Text>
        <View style={styles.macroBar}>
          <View style={{ flex: nutritionPlan.carbPct, backgroundColor: colors.primary }} />
          <View style={{ flex: nutritionPlan.proteinPct, backgroundColor: colors.emerald }} />
          <View style={{ flex: nutritionPlan.fatPct, backgroundColor: colors.amber }} />
        </View>
        <View style={styles.macroLegend}>
          <Text style={[styles.legendText, { color: colors.primary }]}>
            {t.routine.carbs} %{nutritionPlan.carbPct}
          </Text>
          <Text style={[styles.legendText, { color: colors.emerald }]}>
            {t.routine.protein} %{nutritionPlan.proteinPct}
          </Text>
          <Text style={[styles.legendText, { color: colors.amber }]}>
            {t.routine.fat} %{nutritionPlan.fatPct}
          </Text>
        </View>

        {/* Meal Checklist */}
        <Text style={styles.subHeading}>{t.routine.mealsTitle}</Text>
        {nutritionPlan.mealSchedule.map((meal, idx) => {
          const itemId = `meal-${idx}`;
          const checked = routineCheckedIds.includes(itemId);
          return (
            <TouchableOpacity
              key={itemId}
              onPress={() => toggleRoutineItem(itemId)}
              style={[styles.mealCard, checked && styles.checkItemDone]}
            >
              <View style={styles.mealTop}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Ionicons
                    name={checked ? 'checkbox' : 'square-outline'}
                    size={19}
                    color={checked ? colors.emerald : colors.textMuted}
                  />
                  <Text style={styles.mealTitle}>{meal.phase}</Text>
                </View>
                <Text style={styles.mealTime}>{meal.timing}</Text>
              </View>
              {meal.items.map((it, i) => (
                <Text key={i} style={styles.mealItem}>
                  • {it}
                </Text>
              ))}
            </TouchableOpacity>
          );
        })}

        {nutritionPlan.notes.map((n, i) => (
          <Text key={i} style={styles.noteLine}>
            • {n}
          </Text>
        ))}
      </View>

      {/* Ascent Guidance */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconBox, { backgroundColor: colors.emeraldSoft }]}>
            <Ionicons name="compass" size={20} color={colors.emerald} />
          </View>
          <Text style={styles.cardTitle}>{t.routine.ascentTitle}</Text>
        </View>
        {ascentGuidance.map((line, i) => (
          <Text key={i} style={styles.guidanceLine}>
            • {line}
          </Text>
        ))}
      </View>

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
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  cardSub: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  highlightRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.bg,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  highlightLabel: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  highlightVal: { fontSize: 18, fontWeight: '900' },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.bg,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  checkItemDone: {
    borderColor: 'rgba(16, 185, 129, 0.4)',
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
  },
  checkText: { flex: 1, color: colors.text, fontSize: 13, lineHeight: 19 },
  checkTextDone: { color: colors.textSecondary, textDecorationLine: 'line-through' },
  statsSplit: { flexDirection: 'row', gap: 10 },
  statBox: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statLabel: { color: colors.textMuted, fontSize: 11.5, fontWeight: '600' },
  statVal: { color: colors.text, fontSize: 17, fontWeight: '900', marginTop: 3 },
  statUnit: { color: colors.textSecondary, fontSize: 11, marginTop: 2 },
  waterBarBg: {
    height: 10,
    borderRadius: 999,
    backgroundColor: colors.bg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  waterBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 999,
  },
  waterBtnRow: { flexDirection: 'row', gap: 8 },
  waterBtn: {
    flex: 1,
    backgroundColor: colors.primarySoft,
    paddingVertical: 9,
    borderRadius: 11,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  waterBtnText: { color: colors.primary, fontSize: 13, fontWeight: '800' },
  waterResetBtn: {
    width: 40,
    backgroundColor: colors.bg,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subHeading: { color: colors.textSecondary, fontSize: 12.5, fontWeight: '700', marginTop: 4 },
  macroBar: {
    height: 10,
    borderRadius: 999,
    overflow: 'hidden',
    flexDirection: 'row',
    gap: 2,
  },
  macroLegend: { flexDirection: 'row', justifyContent: 'space-between' },
  legendText: { fontSize: 12, fontWeight: '700' },
  mealCard: {
    backgroundColor: colors.bg,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 5,
  },
  mealTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  mealTitle: { color: colors.text, fontSize: 14, fontWeight: '800' },
  mealTime: { color: colors.primary, fontSize: 11.5, fontWeight: '700' },
  mealItem: { color: colors.textSecondary, fontSize: 12.5, lineHeight: 18, paddingLeft: 26 },
  noteLine: { color: colors.textSecondary, fontSize: 12.5, lineHeight: 18 },
  guidanceLine: { color: colors.text, fontSize: 13.5, lineHeight: 20 },
});
