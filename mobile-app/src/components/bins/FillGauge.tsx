import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface FillGaugeProps {
  percent: number;
  height?: number;
}

export const FillGauge: React.FC<FillGaugeProps> = ({ percent, height = 8 }) => {
  const clamped = Math.min(100, Math.max(0, percent));

  const getGaugeColor = (pct: number) => {
    if (pct >= 85) return '#EF4444'; // Red
    if (pct >= 70) return '#F59E0B'; // Orange
    return '#10B981'; // Green
  };

  const color = getGaugeColor(clamped);

  return (
    <View style={styles.container}>
      <View style={[styles.track, { height }]}>
        <View style={[styles.bar, { width: `${clamped}%`, height, backgroundColor: color }]} />
      </View>
      <Text style={[styles.text, { color }]}>{clamped}%</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  track: {
    flex: 1,
    backgroundColor: '#334155',
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: 8,
  },
  bar: {
    borderRadius: 4,
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
    minWidth: 36,
    textAlign: 'right',
  },
});

