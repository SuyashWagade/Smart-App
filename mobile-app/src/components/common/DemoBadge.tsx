import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Radio } from 'lucide-react-native';

interface DemoBadgeProps {
  isDemo?: boolean;
}

export const DemoBadge: React.FC<DemoBadgeProps> = ({ isDemo = true }) => {
  if (!isDemo) return null;

  return (
    <View style={styles.badge}>
      <Radio size={12} color="#F59E0B" style={styles.icon} />
      <Text style={styles.text}>Demo Data</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.4)',
  },
  icon: {
    marginRight: 4,
  },
  text: {
    color: '#F59E0B',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});

