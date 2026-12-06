import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect, Circle, Path, Line, Defs, LinearGradient, Stop } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { MapPin, Clock, ShieldAlert } from 'lucide-react-native';
import { theme } from '../theme';
import { RobotTelemetry } from '../types';
import { BatteryIndicator } from './BatteryIndicator';

interface RobotStatusCardProps {
  telemetry: RobotTelemetry;
}

export const RobotStatusCard: React.FC<RobotStatusCardProps> = ({ telemetry }) => {
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (telemetry.online) {
      pulse.value = withRepeat(withTiming(0.35, { duration: 1100 }), -1, true);
    } else {
      pulse.value = 1;
    }
  }, [telemetry.online, pulse]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
  }));

  const modeColor =
    telemetry.mode === 'EMERGENCY_STOP'
      ? theme.colors.danger
      : telemetry.mode === 'AUTO'
      ? theme.colors.primary
      : telemetry.mode === 'MANUAL'
      ? theme.colors.warning
      : theme.colors.secondary;

  const commTime = new Date(telemetry.lastCommTime).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <View style={styles.card}>
      {/* Top Status Row */}
      <View style={styles.topRow}>
        <View style={styles.statusGroup}>
          <Animated.View
            style={[
              styles.statusDot,
              { backgroundColor: telemetry.online ? theme.colors.success : theme.colors.danger },
              pulseStyle,
            ]}
          />
          <Text
            style={[
              styles.onlineText,
              { color: telemetry.online ? theme.colors.success : theme.colors.danger },
            ]}
          >
            {telemetry.online ? 'ONLINE' : 'OFFLINE'}
          </Text>
          <View style={[styles.modeBadge, { borderColor: `${modeColor}55`, backgroundColor: `${modeColor}1A` }]}>
            <Text style={[styles.modeText, { color: modeColor }]}>{telemetry.mode}</Text>
          </View>
        </View>

        <BatteryIndicator percentage={telemetry.batteryPct} isCharging={telemetry.isCharging} />
      </View>

      {/* Main Content: Robot 3D-style SVG + Telemetry */}
      <View style={styles.mainRow}>
        <View style={styles.illustrationBox}>
          <Svg width={96} height={86} viewBox="0 0 96 86">
            <Defs>
              <LinearGradient id="chassisGrad" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor="#1E3A5F" />
                <Stop offset="1" stopColor="#0F172A" />
              </LinearGradient>
            </Defs>
            {/* Base shadow */}
            <Rect x="14" y="72" width="68" height="8" rx="4" fill="rgba(34, 211, 238, 0.14)" />
            {/* Wheels */}
            <Rect x="16" y="62" width="14" height="10" rx="4" fill="#334155" stroke="#22D3EE" strokeWidth="1" />
            <Rect x="66" y="62" width="14" height="10" rx="4" fill="#334155" stroke="#22D3EE" strokeWidth="1" />
            {/* Robot Body */}
            <Rect x="14" y="24" width="68" height="40" rx="10" fill="url(#chassisGrad)" stroke="#22D3EE" strokeWidth="1.5" />
            {/* 4 Segregated Bin Slots */}
            <Rect x="22" y="34" width="10" height="20" rx="3" fill="#FACC15" />
            <Rect x="36" y="34" width="10" height="20" rx="3" fill="#EF4444" />
            <Rect x="50" y="34" width="10" height="20" rx="3" fill="#F8FAFC" />
            <Rect x="64" y="34" width="10" height="20" rx="3" fill="#3B82F6" />
            {/* Sensor Mast & ESP32-CAM Head */}
            <Line x1="48" y1="24" x2="48" y2="12" stroke="#64748B" strokeWidth="3" />
            <Rect x="34" y="4" width="28" height="12" rx="4" fill="#172438" stroke="#22D3EE" strokeWidth="1.5" />
            <Circle cx="48" cy="10" r="3.5" fill={telemetry.online ? '#22D3EE' : '#F87171'} />
            <Path d="M 20 24 L 76 24" stroke="#22D3EE" strokeOpacity="0.35" strokeWidth="1" />
          </Svg>
        </View>

        <View style={styles.infoCol}>
          <Text style={styles.robotId}>{telemetry.robotId}</Text>
          <Text style={styles.robotName} numberOfLines={1}>
            {telemetry.robotName}
          </Text>

          <View style={styles.metaRow}>
            <MapPin size={13} color={theme.colors.primary} />
            <Text style={styles.metaText} numberOfLines={1}>
              {telemetry.location?.indoorZone ?? 'Location unavailable'}
            </Text>
          </View>

          <View style={styles.metaRow}>
            <Clock size={13} color={theme.colors.textSecondary} />
            <Text style={styles.metaText}>Last sync: {commTime}</Text>
          </View>

          {telemetry.obstacleDetected && (
            <View style={styles.obstaclePill}>
              <ShieldAlert size={12} color={theme.colors.warning} />
              <Text style={styles.obstacleText}>
                Obstacle at {telemetry.obstacleDistanceCm ?? '--'} cm
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
    shadowColor: theme.colors.primary,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  statusGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  onlineText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  modeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
  },
  modeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  illustrationBox: {
    width: 104,
    height: 94,
    backgroundColor: theme.colors.elevated,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCol: {
    flex: 1,
    gap: 5,
  },
  robotId: {
    color: theme.colors.primary,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  robotName: {
    color: theme.colors.text,
    fontSize: theme.typography.cardTitle,
    fontWeight: '700',
    marginBottom: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.caption,
    flex: 1,
  },
  obstaclePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(251, 191, 36, 0.14)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: theme.radius.sm,
    gap: 4,
    marginTop: 2,
  },
  obstacleText: {
    color: theme.colors.warning,
    fontSize: 11,
    fontWeight: '700',
  },
});

