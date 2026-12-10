import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { DisclaimerBanner } from '../components/DisclaimerBanner';
import { useApp } from '../context/AppContext';
import { describeWeatherCode, UI_TEXT } from '../i18n/translations';
import { colors } from '../theme/colors';
import { AwarenessLevel, FactorImpact, LocationMode, LocationVerificationStatus } from '../types/models';

const LOCATION_STATUS_COLOR: Record<LocationVerificationStatus, string> = {
  on_mountain_verified: colors.emerald,
  high_altitude_unlisted: colors.primary,
  low_altitude_off_mountain: colors.textSecondary,
  sensor_mismatch: colors.amber,
  manual_on_mountain: colors.primary,
  manual_off_mountain: colors.textSecondary,
};

const AWARENESS_STYLE: Record<
  AwarenessLevel,
  { color: string; bg: string; icon: keyof typeof Ionicons.glyphMap }
> = {
  optimal: { color: colors.emerald, bg: colors.emeraldSoft, icon: 'checkmark-circle' },
  caution: { color: colors.amber, bg: colors.amberSoft, icon: 'alert-circle' },
  rest_recommended: { color: colors.orange, bg: colors.orangeSoft, icon: 'pause-circle' },
  high_risk: { color: colors.danger, bg: colors.dangerSoft, icon: 'warning' },
};

const IMPACT_COLOR: Record<FactorImpact, string> = {
  positive: colors.emerald,
  neutral: colors.primary,
  warning: colors.amber,
  critical: colors.danger,
};

export function DashboardScreen() {
  const {
    profile,
    selectedMountain,
    currentAltitudeM,
    setCurrentAltitudeM,
    locationContext,
    locationChecking,
    verifyOfflineLocation,
    setLocationMode,
    weather,
    weatherLoading,
    weatherError,
    refreshWeather,
    latestCheckIn,
    assessment,
    settings,
  } = useApp();
  const navigation = useNavigation<any>();
  const tabBarHeight = useBottomTabBarHeight();
  const lang = settings.language;
  const t = UI_TEXT[lang];
  const tr = lang === 'tr';

  const statusMeta = AWARENESS_STYLE[assessment.awarenessLevel];

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, { paddingBottom: tabBarHeight + 24 }]}
    >
      {/* Mountain & Weather Hero */}
      <View style={styles.heroCard}>
        <View style={styles.heroHeader}>
          <View style={styles.heroTitleWrap}>
            <Text style={styles.regionText}>
              {selectedMountain.region} · {selectedMountain.country}
            </Text>
            <Text style={styles.mountainName}>{selectedMountain.name}</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Profile')}
            style={styles.changeMountainBtn}
          >
            <Ionicons name="location" size={14} color={colors.primary} />
            <Text style={styles.changeMountainText}>{tr ? 'Değiştir' : 'Change'}</Text>
          </TouchableOpacity>
        </View>

        {/* Altitude & Oxygen Strip */}
        <View style={styles.altRow}>
          <View style={styles.altMetric}>
            <Text style={styles.metricLabel}>{t.dashboard.currentAlt}</Text>
            <View style={styles.altStepper}>
              <TouchableOpacity
                onPress={() => setCurrentAltitudeM(currentAltitudeM - 100)}
                style={styles.stepBtn}
              >
                <Ionicons name="remove" size={16} color={colors.text} />
              </TouchableOpacity>
              <Text style={styles.altValue}>{currentAltitudeM} m</Text>
              <TouchableOpacity
                onPress={() => setCurrentAltitudeM(currentAltitudeM + 100)}
                style={styles.stepBtn}
              >
                <Ionicons name="add" size={16} color={colors.text} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.altDivider} />

          <View style={styles.altMetric}>
            <Text style={styles.metricLabel}>{t.dashboard.summit}</Text>
            <Text style={styles.subMetricValue}>{selectedMountain.summitAltitudeM} m</Text>
          </View>

          <View style={styles.altDivider} />

          <View style={styles.altMetric}>
            <Text style={styles.metricLabel}>{t.dashboard.effectiveO2}</Text>
            <Text style={[styles.subMetricValue, { color: colors.primary }]}>
              %{assessment.effectiveOxygenPct}
            </Text>
          </View>
        </View>

        {/* Weather Panel */}
        <View style={styles.weatherBox}>
          <View style={styles.weatherTop}>
            <View style={styles.weatherTitleRow}>
              <Ionicons name="partly-sunny" size={16} color={colors.primary} />
              <Text style={styles.weatherTitle}>{t.dashboard.weatherNow}</Text>
              {weather && (
                <View style={styles.cachePill}>
                  <Text style={styles.cachePillText}>
                    {weather.isCached ? t.dashboard.cachedBadge : t.dashboard.liveBadge}
                  </Text>
                </View>
              )}
            </View>
            <TouchableOpacity onPress={refreshWeather} disabled={weatherLoading}>
              {weatherLoading ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Ionicons name="refresh" size={18} color={colors.primary} />
              )}
            </TouchableOpacity>
          </View>

          {weather ? (
            <>
              <View style={styles.weatherGrid}>
                <View style={styles.weatherCell}>
                  <Text style={styles.weatherVal}>{Math.round(weather.temperatureC)}°C</Text>
                  <Text style={styles.weatherSub}>
                    {tr ? 'Hissedilen' : 'Feels'} {Math.round(weather.apparentTempC)}°C
                  </Text>
                </View>
                <View style={styles.weatherCell}>
                  <Text style={styles.weatherVal}>
                    {Math.round(weather.windSpeedKmh)} km/s
                  </Text>
                  <Text style={styles.weatherSub}>{tr ? 'Rüzgar' : 'Wind'}</Text>
                </View>
                <View style={styles.weatherCell}>
                  <Text style={styles.weatherVal}>{Math.round(weather.pressureHpa)} hPa</Text>
                  <Text style={styles.weatherSub}>%{weather.humidityPct} RH</Text>
                </View>
              </View>
              <Text style={styles.weatherCondition}>
                {describeWeatherCode(weather.weatherCode, lang)} ·{' '}
                {selectedMountain.latitude.toFixed(2)}°, {selectedMountain.longitude.toFixed(2)}°
              </Text>
            </>
          ) : (
            <Text style={styles.weatherFallback}>
              {weatherError ?? (tr ? 'Hava durumu yükleniyor...' : 'Loading weather...')}
            </Text>
          )}
        </View>

        {/* Offline Sensor & Location Verification */}
        <View style={styles.weatherBox}>
          <View style={styles.weatherTop}>
            <View style={styles.weatherTitleRow}>
              <Ionicons name="compass" size={16} color={colors.emerald} />
              <Text style={styles.weatherTitle}>{t.dashboard.locationCardTitle}</Text>
            </View>
            <View
              style={[
                styles.cachePill,
                {
                  borderWidth: 1,
                  borderColor: LOCATION_STATUS_COLOR[locationContext.verificationStatus],
                },
              ]}
            >
              <Text
                style={[
                  styles.cachePillText,
                  { color: LOCATION_STATUS_COLOR[locationContext.verificationStatus] },
                ]}
              >
                {t.dashboard.verificationLabels[locationContext.verificationStatus]}
              </Text>
            </View>
          </View>

          <View style={styles.locModeRow}>
            {(['auto_sensor', 'manual_mountain', 'manual_city'] as LocationMode[]).map((mode) => {
              const active = locationContext.mode === mode;
              return (
                <TouchableOpacity
                  key={mode}
                  onPress={() => setLocationMode(mode)}
                  style={[styles.locModePill, active && styles.locModePillActive]}
                >
                  <Text
                    style={[
                      styles.locModeText,
                      active && styles.locModeTextActive,
                    ]}
                  >
                    {t.dashboard.locationModes[mode]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {locationContext.checkedAt && (
            <Text style={styles.weatherCondition}>
              {locationContext.resolvedAltitudeM !== undefined
                ? `${tr ? 'Sensör İrtifa' : 'Sensor Alt'}: ${locationContext.resolvedAltitudeM}m`
                : ''}
              {locationContext.barometricPressureHpa !== undefined
                ? ` · ${locationContext.barometricPressureHpa} hPa`
                : ''}
              {locationContext.distanceToSelectedMountainKm !== undefined
                ? ` · ${tr ? 'Dağa' : 'To peak'}: ${locationContext.distanceToSelectedMountainKm} km`
                : ''}
            </Text>
          )}
          {locationContext.note && (
            <Text style={styles.weatherFallback}>{locationContext.note}</Text>
          )}

          <TouchableOpacity
            onPress={verifyOfflineLocation}
            disabled={locationChecking}
            style={styles.verifyLocBtn}
          >
            {locationChecking ? (
              <ActivityIndicator size="small" color={colors.emerald} />
            ) : (
              <Ionicons name="locate" size={15} color={colors.emerald} />
            )}
            <Text style={styles.verifyLocBtnText}>
              {locationChecking ? t.dashboard.verifyingBtn : t.dashboard.verifyOfflineBtn}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Context Relevance Alert (City / Flu / Mismatch / Infection Overlap) */}
      {assessment.contextAlertTitle && assessment.contextAlertBody && (
        <View
          style={[
            styles.contextAlertBox,
            assessment.contextRelevance === 'low_altitude_inactive' && styles.contextAlertInfo,
          ]}
        >
          <View style={styles.redFlagHeader}>
            <Ionicons
              name={
                assessment.contextRelevance === 'low_altitude_inactive'
                  ? 'information-circle'
                  : 'medkit'
              }
              size={19}
              color={
                assessment.contextRelevance === 'low_altitude_inactive'
                  ? colors.primary
                  : colors.amber
              }
            />
            <Text
              style={[
                styles.contextAlertTitle,
                assessment.contextRelevance === 'low_altitude_inactive' && {
                  color: colors.primary,
                },
              ]}
            >
              {assessment.contextAlertTitle}
            </Text>
          </View>
          <Text style={styles.contextAlertBody}>{assessment.contextAlertBody}</Text>
        </View>
      )}

      {/* Red Flag Banner */}
      {assessment.hasRedFlags && (
        <View style={styles.redFlagBox}>
          <View style={styles.redFlagHeader}>
            <Ionicons name="warning" size={20} color={colors.danger} />
            <Text style={styles.redFlagTitle}>{t.dashboard.redFlagTitle}</Text>
          </View>
          <Text style={styles.redFlagText}>{t.dashboard.redFlagText}</Text>
        </View>
      )}

      {/* Awareness Score Gauge Card */}
      <View style={styles.card}>
        <View style={styles.scoreHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{t.dashboard.readiness}</Text>
            <View style={[styles.statusBadge, { backgroundColor: statusMeta.bg }]}>
              <Ionicons name={statusMeta.icon} size={15} color={statusMeta.color} />
              <Text style={[styles.statusBadgeText, { color: statusMeta.color }]}>
                {t.awarenessLabels[assessment.awarenessLevel]}
              </Text>
            </View>
          </View>

          <View style={[styles.scoreCircle, { borderColor: statusMeta.color }]}>
            <Text style={[styles.scoreNumber, { color: statusMeta.color }]}>
              {assessment.readinessScore}
            </Text>
            <Text style={styles.scoreMax}>/100</Text>
          </View>
        </View>

        <View style={styles.quickActionRow}>
          <TouchableOpacity
            onPress={() => navigation.navigate('CheckIn')}
            style={styles.primaryCta}
          >
            <Ionicons name="pulse" size={17} color={colors.bg} />
            <Text style={styles.primaryCtaText}>{t.dashboard.logCheckin}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('AiCoach')}
            style={styles.secondaryCta}
          >
            <Ionicons name="sparkles" size={17} color={colors.primary} />
            <Text style={styles.secondaryCtaText}>{t.dashboard.askAi}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Snapshot Targets */}
      <Text style={styles.sectionHeading}>{t.dashboard.snapshotTitle}</Text>
      <View style={styles.snapshotGrid}>
        <TouchableOpacity
          onPress={() => navigation.navigate('Routine')}
          style={styles.snapCard}
        >
          <Ionicons name="moon" size={18} color="#A78BFA" />
          <Text style={styles.snapVal}>
            {assessment.sleepPlan.targetHoursMin}–{assessment.sleepPlan.targetHoursMax} s
          </Text>
          <Text style={styles.snapLbl}>{t.dashboard.sleepGoal}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('Routine')}
          style={styles.snapCard}
        >
          <Ionicons name="water" size={18} color={colors.primary} />
          <Text style={styles.snapVal}>
            {assessment.nutritionPlan.hydrationTargetLiters} L
          </Text>
          <Text style={styles.snapLbl}>{t.dashboard.waterGoal}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('Routine')}
          style={styles.snapCard}
        >
          <Ionicons name="flame" size={18} color={colors.amber} />
          <Text style={styles.snapVal}>
            {assessment.nutritionPlan.dailyCaloriesMin}–
            {assessment.nutritionPlan.dailyCaloriesMax}
          </Text>
          <Text style={styles.snapLbl}>{t.dashboard.calorieGoal} (kcal)</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('CheckIn')}
          style={styles.snapCard}
        >
          <Ionicons name="heart" size={18} color={colors.emerald} />
          <Text style={styles.snapVal}>
            {latestCheckIn
              ? `${latestCheckIn.spo2Pct}% · ${latestCheckIn.heartRateBpm}`
              : `${profile.baselineSpo2}% · ${profile.baselineRestingHr}`}
          </Text>
          <Text style={styles.snapLbl}>{t.dashboard.latestBio}</Text>
        </TouchableOpacity>
      </View>

      {/* Multi-Parameter Breakdown */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t.dashboard.factorsTitle}</Text>
        <View style={styles.factorList}>
          {assessment.factorBreakdown.map((item, idx) => (
            <View key={idx} style={styles.factorRow}>
              <View
                style={[styles.factorDot, { backgroundColor: IMPACT_COLOR[item.impact] }]}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.factorLabel}>{item.label}</Text>
                <Text style={styles.factorDetail}>{item.detail}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* 3-Day Forecast */}
      {weather && weather.dailyForecast.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t.dashboard.forecastTitle}</Text>
          <View style={styles.forecastRow}>
            {weather.dailyForecast.map((day) => (
              <View key={day.date} style={styles.forecastDay}>
                <Text style={styles.forecastDate}>{day.date.slice(5)}</Text>
                <Text style={styles.forecastTemp}>
                  {Math.round(day.tempMin)}° / {Math.round(day.tempMax)}°
                </Text>
                <Text style={styles.forecastMeta}>
                  {Math.round(day.windMax)} km/s · %{day.precipProb}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <DisclaimerBanner language={lang} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: 16,
    gap: 14,
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 14,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  heroTitleWrap: {
    flex: 1,
  },
  regionText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginBottom: 3,
  },
  mountainName: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  changeMountainBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  changeMountainText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  altRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  altMetric: {
    flex: 1,
    alignItems: 'center',
  },
  altDivider: {
    width: 1,
    height: 32,
    backgroundColor: colors.border,
  },
  metricLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  altStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  altValue: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  subMetricValue: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  weatherBox: {
    backgroundColor: colors.bg,
    borderRadius: 16,
    padding: 13,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  weatherTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  weatherTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  weatherTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  cachePill: {
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  cachePillText: {
    color: colors.textSecondary,
    fontSize: 10.5,
    fontWeight: '600',
  },
  weatherGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  weatherCell: {
    flex: 1,
  },
  weatherVal: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  weatherSub: {
    color: colors.textMuted,
    fontSize: 11.5,
    marginTop: 2,
  },
  weatherCondition: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  weatherFallback: {
    color: colors.textMuted,
    fontSize: 12.5,
  },
  redFlagBox: {
    backgroundColor: colors.dangerSoft,
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.45)',
    gap: 6,
  },
  redFlagHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  redFlagTitle: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  redFlagText: {
    color: '#FECACA',
    fontSize: 13,
    lineHeight: 19,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 15.5,
    fontWeight: '800',
  },
  scoreHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    marginTop: 8,
  },
  statusBadgeText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  scoreCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 4,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreNumber: {
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 26,
  },
  scoreMax: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  quickActionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryCta: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 13,
  },
  primaryCtaText: {
    color: colors.bg,
    fontSize: 13.5,
    fontWeight: '800',
  },
  secondaryCta: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primarySoft,
    paddingVertical: 12,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  secondaryCtaText: {
    color: colors.primary,
    fontSize: 13.5,
    fontWeight: '800',
  },
  sectionHeading: {
    color: colors.textSecondary,
    fontSize: 12.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  snapshotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  snapCard: {
    width: '48.4%',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 5,
  },
  snapVal: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 2,
  },
  snapLbl: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  factorList: {
    gap: 10,
  },
  factorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.bg,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  factorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  },
  factorLabel: {
    color: colors.text,
    fontSize: 13.5,
    fontWeight: '700',
    marginBottom: 2,
  },
  factorDetail: {
    color: colors.textSecondary,
    fontSize: 12.5,
    lineHeight: 18,
  },
  forecastRow: {
    flexDirection: 'row',
    gap: 8,
  },
  forecastDay: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: 4,
  },
  forecastDate: {
    color: colors.primary,
    fontSize: 11.5,
    fontWeight: '700',
  },
  forecastTemp: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
  },
  forecastMeta: {
    color: colors.textMuted,
    fontSize: 10.5,
  },
  locModeRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  locModePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  locModePillActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  locModeText: {
    color: colors.textSecondary,
    fontSize: 11.5,
    fontWeight: '700',
  },
  locModeTextActive: {
    color: colors.primary,
  },
  verifyLocBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.emeraldSoft,
    paddingVertical: 9,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
  },
  verifyLocBtnText: {
    color: colors.emerald,
    fontSize: 12.5,
    fontWeight: '800',
  },
  contextAlertBox: {
    backgroundColor: colors.amberSoft,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.45)',
    gap: 6,
  },
  contextAlertInfo: {
    backgroundColor: colors.primarySoft,
    borderColor: 'rgba(56, 189, 248, 0.4)',
  },
  contextAlertTitle: {
    flex: 1,
    color: colors.amber,
    fontSize: 13,
    fontWeight: '800',
  },
  contextAlertBody: {
    color: colors.text,
    fontSize: 12.8,
    lineHeight: 19,
  },
});
