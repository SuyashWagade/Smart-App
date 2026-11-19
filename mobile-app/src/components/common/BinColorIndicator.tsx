import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BinColorCode, BIN_COLORS } from '../../constants/binColors';

interface BinColorIndicatorProps {
  category: BinColorCode | string;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export const BinColorIndicator: React.FC<BinColorIndicatorProps> = ({
  category,
  size = 'md',
  showLabel = true,
}) => {
  const info = BIN_COLORS[category as BinColorCode] || {
    hex: '#94A3B8',
    label: category,
    border: '#64748B',
  };

  const dotSizes = { sm: 8, md: 12, lg: 16 };
  const fontSizes = { sm: 11, md: 13, lg: 15 };

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.dot,
          {
            width: dotSizes[size],
            height: dotSizes[size],
            backgroundColor: info.hex,
            borderColor: (info as any).border || 'transparent',
            borderWidth: (info as any).border ? 1.5 : 0,
          },
        ]}
      />
      {showLabel && (
        <Text style={[styles.label, { fontSize: fontSizes[size] }]}>
          {category}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    borderRadius: 999,
    marginRight: 6,
  },
  label: {
    color: '#E2E8F0',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});

