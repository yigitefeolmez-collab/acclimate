import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import { colors } from '../theme/colors';
import { DailyCheckIn, Language } from '../types/models';

type MetricKey = 'spo2Pct' | 'heartRateBpm' | 'symptomScore' | 'altitudeM';

export function TrendChart({
  checkIns,
  language,
}: {
  checkIns: DailyCheckIn[];
  language: Language;
}) {
  const [metric, setMetric] = useState<MetricKey>('spo2Pct');
  const tr = language === 'tr';

  const metrics: Array<{
    key: MetricKey;
    label: string;
    color: string;
    unit: string;
  }> = [
    { key: 'spo2Pct', label: 'SpO₂', color: colors.primary, unit: '%' },
    { key: 'heartRateBpm', label: tr ? 'Nabız' : 'HR', color: colors.emerald, unit: 'bpm' },
    {
      key: 'symptomScore',
      label: tr ? 'Semptom' : 'Symptoms',
      color: colors.amber,
      unit: '/12',
    },
    { key: 'altitudeM', label: tr ? 'İrtifa' : 'Altitude', color: '#A78BFA', unit: 'm' },
  ];

  const activeMetric = metrics.find((m) => m.key === metric) ?? metrics[0];
  const recent = checkIns.slice(-8);

  const values = recent.map((c) => {
    if (metric === 'symptomScore') {
      return c.symptoms.headache + c.symptoms.nausea + c.symptoms.fatigue + c.symptoms.dizziness;
    }
    return c[metric];
  });

  const width = 320;
  const height = 148;
  const padL = 36;
  const padR = 16;
  const padT = 18;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const rawMin = values.length > 0 ? Math.min(...values) : 0;
  const rawMax = values.length > 0 ? Math.max(...values) : 100;
  const span = Math.max(4, rawMax - rawMin);
  const yMin = Math.max(0, Math.floor(rawMin - span * 0.15));
  const yMax = Math.ceil(rawMax + span * 0.15);
  const yRange = Math.max(1, yMax - yMin);

  const points = values.map((v, i) => {
    const x =
      values.length <= 1 ? padL + plotW / 2 : padL + (i / (values.length - 1)) * plotW;
    const y = padT + plotH - ((v - yMin) / yRange) * plotH;
    return { x, y, v };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  return (
    <View style={styles.container}>
      <View style={styles.chipRow}>
        {metrics.map((m) => {
          const active = m.key === metric;
          return (
            <TouchableOpacity
              key={m.key}
              onPress={() => setMetric(m.key)}
              style={[
                styles.chip,
                active && { borderColor: m.color, backgroundColor: colors.surfaceElevated },
              ]}
            >
              <Text style={[styles.chipText, active && { color: m.color }]}>{m.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {recent.length === 0 ? (
        <Text style={styles.emptyText}>
          {tr ? 'Grafik için en az 1 kayıt ekleyin.' : 'Add at least 1 check-in to plot.'}
        </Text>
      ) : (
        <View style={styles.svgWrap}>
          <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
            {[0, 0.5, 1].map((frac) => {
              const y = padT + plotH * frac;
              const val = Math.round(yMax - yRange * frac);
              return (
                <React.Fragment key={frac}>
                  <Line
                    x1={padL}
                    y1={y}
                    x2={width - padR}
                    y2={y}
                    stroke={colors.border}
                    strokeWidth={1}
                    strokeDasharray="4 4"
                  />
                  <SvgText
                    x={padL - 6}
                    y={y + 4}
                    fill={colors.textMuted}
                    fontSize={10}
                    textAnchor="end"
                  >
                    {val}
                  </SvgText>
                </React.Fragment>
              );
            })}

            {points.length > 1 && (
              <Path
                d={linePath}
                fill="none"
                stroke={activeMetric.color}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {points.map((p, idx) => (
              <React.Fragment key={idx}>
                <Circle
                  cx={p.x}
                  cy={p.y}
                  r={4.2}
                  fill={colors.bg}
                  stroke={activeMetric.color}
                  strokeWidth={2.4}
                />
                <SvgText
                  x={p.x}
                  y={height - 6}
                  fill={colors.textMuted}
                  fontSize={9.5}
                  textAnchor="middle"
                >
                  #{idx + 1}
                </SvgText>
              </React.Fragment>
            ))}
          </Svg>
          <Text style={styles.latestVal}>
            {tr ? 'Son:' : 'Latest:'} {values[values.length - 1]}
            {activeMetric.unit}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  chipText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  svgWrap: {
    alignItems: 'center',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 20,
  },
  latestVal: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
});
