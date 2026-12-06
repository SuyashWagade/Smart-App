import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Battery, BatteryCharging, BatteryLow } from 'lucide-react-native';
import { theme } from '../theme';

interface BatteryIndicatorProps {
  percentage: number;
  isCharging?: boolean;
  compact?: boolean;
}

export const BatteryIndicator: React.FC<BatteryIndicatorProps> = ({
  percentage,
  isCharging = false,
  compact = false,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const color =
    clamped <= 20
      ? theme.colors.danger
      : clamped <= 45
      ? theme.colors.warning
      : theme.colors.success;

  const Icon = isCharging
    ? BatteryCharging
    : clamped <= 20
    ? BatteryLow
    : Battery;

  return (
    <View style={[styles.container, compact && styles.compact, { borderColor: `${color}44` }]}>
      <Icon size={compact ? 14 : 16} color={color} />
      <Text style={[styles.text, compact && styles.compactText, { color }]}>
        {clamped}%
      </Text>
      {isCharging && !compact && (
        <Text style={styles.chargingTag}>CHG</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.elevated,
    paddingHorizontal: theme.spacing.sm + 2,
    paddingVertical: theme.spacing.xs + 1,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    gap: 5,
  },
  compact: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 3,
  },
  text: {
    fontSize: theme.typography.caption,
    fontWeight: '800',
  },
  compactText: {
    fontSize: 11,
  },
  chargingTag: {
    fontSize: 9,
    fontWeight: '800',
    color: theme.colors.primary,
    marginLeft: 2,
  },
});

