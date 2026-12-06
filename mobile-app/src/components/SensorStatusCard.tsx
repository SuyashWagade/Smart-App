import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Camera, Cpu, Scale, Navigation, Radar } from 'lucide-react-native';
import { theme } from '../theme';
import { SensorReading } from '../types';

interface SensorStatusCardProps {
  sensor: SensorReading;
}

export const SensorStatusCard: React.FC<SensorStatusCardProps> = ({ sensor }) => {
  const statusColor =
    sensor.status === 'OK'
      ? theme.colors.success
      : sensor.status === 'WARN'
      ? theme.colors.warning
      : theme.colors.danger;

  const Icon =
    sensor.type === 'ESP32_CAM'
      ? Camera
      : sensor.type === 'LOAD_CELL'
      ? Scale
      : sensor.type === 'GPS'
      ? Navigation
      : sensor.type === 'LIDAR'
      ? Radar
      : Cpu;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.iconBox}>
          <Icon size={16} color={theme.colors.primary} />
        </View>
        <View style={[styles.badge, { backgroundColor: `${statusColor}1A` }]}>
          <Text style={[styles.badgeText, { color: statusColor }]}>{sensor.status}</Text>
        </View>
      </View>

      <Text style={styles.name} numberOfLines={1}>
        {sensor.name}
      </Text>
      <Text style={styles.reading} numberOfLines={1}>
        {sensor.reading}
      </Text>
      <Text style={styles.updated}>{sensor.lastUpdated}</Text>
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
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  iconBox: {
    width: 30,
    height: 30,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.elevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: theme.radius.sm,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  name: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  reading: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  updated: {
    color: theme.colors.textMuted,
    fontSize: 10,
    marginTop: 4,
  },
});

