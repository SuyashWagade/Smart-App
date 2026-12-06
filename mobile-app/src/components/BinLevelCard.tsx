import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { theme } from '../theme';
import { BinLevel } from '../types';
import { WASTE_CATEGORIES } from '../constants/wasteCategories';

interface BinLevelCardProps {
  bin: BinLevel;
}

export const BinLevelCard: React.FC<BinLevelCardProps> = ({ bin }) => {
  const cfg = WASTE_CATEGORIES[bin.category];
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(Math.max(0, Math.min(100, bin.fillPct)), { duration: 550 });
  }, [bin.fillPct, progress]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  const isCritical = bin.fillPct >= 80 || bin.status === 'FULL';

  return (
    <View style={[styles.card, isCritical && { borderColor: `${theme.colors.danger}66` }]}>
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View style={[styles.colorBar, { backgroundColor: cfg.color }]} />
          <View>
            <Text style={styles.catLabel}>{cfg.shortLabel.toUpperCase()}</Text>
            <Text style={styles.catSub} numberOfLines={1}>
              {cfg.name}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: isCritical
                ? 'rgba(248, 113, 113, 0.16)'
                : 'rgba(52, 211, 153, 0.14)',
            },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: isCritical ? theme.colors.danger : theme.colors.success },
            ]}
          >
            {bin.fillPct}%
          </Text>
        </View>
      </View>

      <View style={styles.track}>
        <Animated.View
          style={[
            styles.fill,
            { backgroundColor: cfg.color },
            fillStyle,
          ]}
        />
      </View>

      <View style={styles.footerRow}>
        <Text style={styles.weightText}>
          {bin.weightKg.toFixed(2)} kg / {bin.maxCapacityKg} kg
        </Text>
        <Text style={styles.statusCaption}>
          {isCritical ? 'Near Full' : bin.status}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm + 2,
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    marginRight: 6,
  },
  colorBar: {
    width: 4,
    height: 26,
    borderRadius: 2,
  },
  catLabel: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  catSub: {
    color: theme.colors.textSecondary,
    fontSize: 10,
  },
  statusBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: theme.radius.sm,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '800',
  },
  track: {
    height: 7,
    backgroundColor: theme.colors.elevated,
    borderRadius: theme.radius.full,
    overflow: 'hidden',
    marginBottom: theme.spacing.sm,
  },
  fill: {
    height: 7,
    borderRadius: theme.radius.full,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  weightText: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  statusCaption: {
    color: theme.colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
  },
});

