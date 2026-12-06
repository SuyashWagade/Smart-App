import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react-native';
import { theme } from '../theme';
import { DetectionEvent } from '../types';
import { WASTE_CATEGORIES, WASTE_CATEGORY_LIST, WasteCategoryId } from '../constants/wasteCategories';

interface DetectionCardProps {
  detection: DetectionEvent;
  onApprove?: (id: string) => void;
  onOverride?: (id: string, category: WasteCategoryId) => void;
}

export const DetectionCard: React.FC<DetectionCardProps> = ({
  detection,
  onApprove,
  onOverride,
}) => {
  const cfg = WASTE_CATEGORIES[detection.finalCategory];
  const confPct = Math.round(detection.confidence * 100);
  const needsReview = detection.status === 'PENDING_REVIEW';

  return (
    <View style={[styles.card, { borderLeftColor: cfg.color }]}>
      <View style={styles.topRow}>
        <View style={styles.catRow}>
          <View style={[styles.catBadge, { backgroundColor: cfg.color }]}>
            <Text style={[styles.catText, { color: cfg.textOnColor }]}>
              {cfg.shortLabel.toUpperCase()}
            </Text>
          </View>
          <View style={styles.confBadge}>
            <Text style={styles.confText}>{confPct}% Conf</Text>
          </View>
        </View>

        {needsReview ? (
          <View style={styles.reviewBadge}>
            <AlertTriangle size={12} color={theme.colors.warning} />
            <Text style={styles.reviewText}>REVIEW REQ</Text>
          </View>
        ) : (
          <View style={styles.approvedBadge}>
            <CheckCircle2 size={12} color={theme.colors.success} />
            <Text style={styles.approvedText}>{detection.status}</Text>
          </View>
        )}
      </View>

      <Text style={styles.itemName}>{detection.itemName}</Text>
      <Text style={styles.ruleText}>{cfg.cpcbRule}</Text>
      <Text style={styles.noteText}>{detection.ruleValidationNote}</Text>

      <View style={styles.meterTrack}>
        <View
          style={[
            styles.meterFill,
            {
              width: `${confPct}%`,
              backgroundColor: confPct >= 78 ? theme.colors.success : theme.colors.warning,
            },
          ]}
        />
      </View>

      <View style={styles.footerMeta}>
        <Text style={styles.metaText}>
          Source: {detection.source} • {new Date(detection.timestamp).toLocaleTimeString()}
        </Text>
      </View>

      {needsReview && onApprove && onOverride && (
        <View style={styles.actionsBox}>
          <TouchableOpacity
            style={styles.approveBtn}
            onPress={() => onApprove(detection.id)}
            activeOpacity={0.8}
          >
            <ShieldCheck size={16} color="#0B1220" />
            <Text style={styles.approveBtnText}>
              Approve & Route to {cfg.shortLabel}
            </Text>
          </TouchableOpacity>

          <Text style={styles.overrideLabel}>Or override category:</Text>
          <View style={styles.overrideRow}>
            {WASTE_CATEGORY_LIST.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.overrideChip, { borderColor: cat.borderColor }]}
                onPress={() => onOverride(detection.id, cat.id)}
              >
                <View style={[styles.chipDot, { backgroundColor: cat.color }]} />
                <Text style={styles.chipText}>{cat.shortLabel}</Text>
              </TouchableOpacity>
            ))}
          </View>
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
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  catBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.sm,
  },
  catText: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  confBadge: {
    backgroundColor: theme.colors.elevated,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  confText: {
    color: theme.colors.text,
    fontSize: 11,
    fontWeight: '700',
  },
  reviewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(251, 191, 36, 0.14)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.radius.sm,
    gap: 4,
  },
  reviewText: {
    color: theme.colors.warning,
    fontSize: 10,
    fontWeight: '800',
  },
  approvedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(52, 211, 153, 0.14)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.radius.sm,
    gap: 4,
  },
  approvedText: {
    color: theme.colors.success,
    fontSize: 10,
    fontWeight: '800',
  },
  itemName: {
    color: theme.colors.text,
    fontSize: theme.typography.cardTitle,
    fontWeight: '800',
  },
  ruleText: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  noteText: {
    color: theme.colors.primary,
    fontSize: 12,
    marginTop: 6,
    marginBottom: 8,
  },
  meterTrack: {
    height: 6,
    backgroundColor: theme.colors.elevated,
    borderRadius: theme.radius.full,
    overflow: 'hidden',
    marginBottom: 8,
  },
  meterFill: {
    height: 6,
    borderRadius: theme.radius.full,
  },
  footerMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaText: {
    color: theme.colors.textMuted,
    fontSize: 11,
  },
  actionsBox: {
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  approveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    paddingVertical: 11,
    borderRadius: theme.radius.md,
    gap: 8,
  },
  approveBtnText: {
    color: '#0B1220',
    fontSize: 13,
    fontWeight: '800',
  },
  overrideLabel: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    marginTop: 10,
    marginBottom: 6,
  },
  overrideRow: {
    flexDirection: 'row',
    gap: 6,
  },
  overrideChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.elevated,
    paddingVertical: 7,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    gap: 5,
  },
  chipDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  chipText: {
    color: theme.colors.text,
    fontSize: 11,
    fontWeight: '700',
  },
});

