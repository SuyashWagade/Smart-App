import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Navigation, Clock } from 'lucide-react-native';
import { theme } from '../theme';
import { MissionStatus } from '../types';

interface MissionProgressCardProps {
  mission: MissionStatus | null;
}

export const MissionProgressCard: React.FC<MissionProgressCardProps> = ({ mission }) => {
  if (!mission) {
    return (
      <View style={styles.card}>
        <Text style={styles.emptyTitle}>No Active Mission</Text>
        <Text style={styles.emptySub}>
          Select a destination on Live Map or start a patrol from Controls.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.left}>
          <View style={styles.iconBox}>
            <Navigation size={15} color={theme.colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.missionName} numberOfLines={1}>
              {mission.name}
            </Text>
            <Text style={styles.targetWard} numberOfLines={1}>
              {mission.targetWard}
            </Text>
          </View>
        </View>

        <View style={styles.pctBadge}>
          <Text style={styles.pctText}>{mission.progressPct}%</Text>
        </View>
      </View>

      <View style={styles.track}>
        <View style={[styles.fill, { width: `${mission.progressPct}%` }]} />
      </View>

      <View style={styles.footerRow}>
        <Text style={styles.metaText}>
          Waypoints: {mission.waypointsCompleted}/{mission.waypointsTotal}
        </Text>
        <View style={styles.etaRow}>
          <Clock size={12} color={theme.colors.textSecondary} />
          <Text style={styles.metaText}>ETA {mission.etaMinutes} min</Text>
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
  },
  emptyTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.cardTitle,
    fontWeight: '700',
  },
  emptySub: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.caption,
    marginTop: 4,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    marginRight: 8,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: theme.radius.sm,
    backgroundColor: 'rgba(34, 211, 238, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  missionName: {
    color: theme.colors.text,
    fontSize: theme.typography.cardTitle,
    fontWeight: '700',
  },
  targetWard: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.caption,
  },
  pctBadge: {
    backgroundColor: 'rgba(34, 211, 238, 0.14)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.sm,
  },
  pctText: {
    color: theme.colors.primary,
    fontSize: 13,
    fontWeight: '800',
  },
  track: {
    height: 8,
    backgroundColor: theme.colors.elevated,
    borderRadius: theme.radius.full,
    overflow: 'hidden',
    marginBottom: theme.spacing.sm + 2,
  },
  fill: {
    height: 8,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.full,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  etaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.caption,
    fontWeight: '600',
  },
});

