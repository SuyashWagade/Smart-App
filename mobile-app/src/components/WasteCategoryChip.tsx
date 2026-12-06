import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { WASTE_CATEGORIES, WasteCategoryId } from '../constants/wasteCategories';
import { theme } from '../theme';

interface WasteCategoryChipProps {
  category: WasteCategoryId | 'ALL';
  selected?: boolean;
  onPress?: () => void;
  showFullName?: boolean;
}

export const WasteCategoryChip: React.FC<WasteCategoryChipProps> = ({
  category,
  selected = false,
  onPress,
  showFullName = false,
}) => {
  const cfg = category === 'ALL' ? null : WASTE_CATEGORIES[category];
  const color = cfg ? cfg.color : theme.colors.primary;
  const label = cfg ? (showFullName ? `${cfg.shortLabel} • ${cfg.name}` : cfg.shortLabel) : 'All';

  const content = (
    <View
      style={[
        styles.chip,
        selected && {
          backgroundColor: cfg ? cfg.bgTint : 'rgba(34, 211, 238, 0.14)',
          borderColor: color,
        },
      ]}
    >
      {cfg && <View style={[styles.dot, { backgroundColor: color }]} />}
      <Text style={[styles.label, selected && { color: theme.colors.text, fontWeight: '800' }]}>
        {label}
      </Text>
    </View>
  );

  if (!onPress) return content;

  return (
    <TouchableOpacity activeOpacity={0.75} onPress={onPress}>
      {content}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 7,
    borderRadius: theme.radius.full,
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  label: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.caption,
    fontWeight: '600',
  },
});

