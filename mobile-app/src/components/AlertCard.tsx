import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { AlertOctagon, AlertTriangle, Info, CheckCircle2 } from 'lucide-react-native';
import { theme } from '../theme';
import { RobotAlert } from '../types';

interface AlertCardProps {
  alert: RobotAlert;
  onAcknowledge?: (id: string) => void;
  onResolve?: (id: string) => void;
}

export const AlertCard: React.FC<AlertCardProps> = ({
  alert,
  onAcknowledge,
  onResolve,
}) => {
  const color =
    alert.severity === 'CRITICAL'
      ? theme.colors.danger
      : alert.severity === 'WARNING'
      ? theme.colors.warning
      : theme.colors.primary;

  const Icon =
    alert.severity === 'CRITICAL'
      ? AlertOctagon
      : alert.severity === 'WARNING'
      ? AlertTriangle
      : Info;

  return (
    <View style={[styles.card, { borderLeftColor: color }]}>
      <View style={styles.topRow}>
        <View style={[styles.sevBadge, { backgroundColor: `${color}1F` }]}>
          <Icon size={13} color={color} />
          <Text style={[styles.sevText, { color }]}>{alert.severity}</Text>
        </View>
        <Text style={styles.timeText}>
          {new Date(alert.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </View>

      <Text style={styles.title}>{alert.title}</Text>
      <Text style={styles.desc}>{alert.description}</Text>

      {alert.resolved ? (
        <View style={styles.resolvedRow}>
          <CheckCircle2 size={14} color={theme.colors.success} />
          <Text style={styles.resolvedText}>Resolved</Text>
        </View>
      ) : (
        <View style={styles.actionRow}>
          {!alert.acknowledged && onAcknowledge && (
            <TouchableOpacity
              style={styles.ackBtn}
              onPress={() => onAcknowledge(alert.id)}
              activeOpacity={0.75}
            >
              <Text style={styles.ackText}>Acknowledge</Text>
            </TouchableOpacity>
          )}
          {onResolve && (
            <TouchableOpacity
              style={styles.resolveBtn}
              onPress={() => onResolve(alert.id)}
              activeOpacity={0.75}
            >
              <CheckCircle2 size={14} color={theme.colors.success} />
              <Text style={styles.resolveText}>
                {alert.actionLabel ?? 'Mark Resolved'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderLeftWidth: 4,
    padding: theme.spacing.lg,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  sevBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.radius.sm,
    gap: 5,
  },
  sevText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  timeText: {
    color: theme.colors.textMuted,
    fontSize: theme.typography.caption,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.cardTitle,
    fontWeight: '700',
  },
  desc: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.body,
    marginTop: 4,
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.md,
  },
  ackBtn: {
    flex: 1,
    backgroundColor: theme.colors.elevated,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 9,
    borderRadius: theme.radius.md,
    alignItems: 'center',
  },
  ackText: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  resolveBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(52, 211, 153, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.35)',
    paddingVertical: 9,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  resolveText: {
    color: theme.colors.success,
    fontSize: 12,
    fontWeight: '800',
  },
  resolvedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: theme.spacing.md,
  },
  resolvedText: {
    color: theme.colors.success,
    fontSize: 12,
    fontWeight: '700',
  },
});

