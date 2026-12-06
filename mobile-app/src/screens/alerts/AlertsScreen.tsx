import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert as NativeAlert,
  RefreshControl,
} from 'react-native';
import {
  AlertTriangle,
  Info,
  CheckCircle2,
  BellRing,
  Clock,
  Radio,
} from 'lucide-react-native';
import { DemoBadge } from '../../components/common/DemoBadge';
import { INITIAL_ALERTS } from '../../services/mockData';
import { Alert, AlertSeverity } from '../../types';

export const AlertsScreen = () => {
  const [alerts, setAlerts] = useState<Alert[]>(INITIAL_ALERTS);
  const [filter, setFilter] = useState<'ALL' | 'OPEN' | 'RESOLVED'>('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    setRefreshing(false);
  };

  const totalCount = alerts.length;
  const openCount = alerts.filter((a) => a.status !== 'RESOLVED').length;
  const resolvedCount = alerts.filter((a) => a.status === 'RESOLVED').length;

  const filtered =
    filter === 'ALL'
      ? alerts
      : alerts.filter((a) =>
          filter === 'OPEN' ? a.status !== 'RESOLVED' : a.status === 'RESOLVED'
        );

  const handleAcknowledge = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, status: 'ACKNOWLEDGED', acknowledgedAt: new Date().toISOString() }
          : a
      )
    );
  };

  const handleResolve = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, status: 'RESOLVED', resolvedAt: new Date().toISOString() }
          : a
      )
    );
    NativeAlert.alert(
      'Incident Resolved',
      'Incident marked as resolved and logged into compliance audit ledger.'
    );
  };

  const getSeverityConfig = (sev: AlertSeverity) => {
    switch (sev) {
      case 'CRITICAL':
        return {
          color: '#EF4444',
          bg: 'rgba(239, 68, 68, 0.15)',
          border: 'rgba(239, 68, 68, 0.35)',
        };
      case 'HIGH':
        return {
          color: '#F97316',
          bg: 'rgba(249, 115, 22, 0.15)',
          border: 'rgba(249, 115, 22, 0.35)',
        };
      case 'MEDIUM':
        return {
          color: '#F59E0B',
          bg: 'rgba(245, 158, 11, 0.15)',
          border: 'rgba(245, 158, 11, 0.35)',
        };
      case 'INFO':
      default:
        return {
          color: '#3B82F6',
          bg: 'rgba(59, 130, 246, 0.15)',
          border: 'rgba(59, 130, 246, 0.35)',
        };
    }
  };

  const formatTimestamp = (dateString?: string | null): string => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#3B82F6"
        />
      }
    >
      {/* 1. Header: "System Alerts & Hazards" + DemoBadge */}
      <View style={styles.header}>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>System Alerts & Hazards</Text>
          <Text style={styles.headerSubtitle}>Automated safety threshold triggers</Text>
        </View>
        <DemoBadge isDemo />
      </View>

      {/* 2. Summary cards row at top */}
      <View style={styles.summaryRow}>
        {/* Total Alerts count (red bg badge) */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total Alerts</Text>
          <View style={styles.totalBadge}>
            <Text style={styles.totalBadgeText}>{totalCount}</Text>
          </View>
        </View>

        {/* Open: X (yellow) */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Open</Text>
          <View style={styles.openBadge}>
            <Text style={styles.openBadgeText}>Open: {openCount}</Text>
          </View>
        </View>

        {/* Resolved: X (green) */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Resolved</Text>
          <View style={styles.resolvedSummaryBadge}>
            <Text style={styles.resolvedSummaryBadgeText}>Resolved: {resolvedCount}</Text>
          </View>
        </View>
      </View>

      {/* 3. Filter tabs: ALL | OPEN | RESOLVED (touchable, with active indicator) */}
      <View style={styles.filterContainer}>
        {(['ALL', 'OPEN', 'RESOLVED'] as const).map((tab) => {
          const isActive = filter === tab;
          return (
            <TouchableOpacity
              key={tab}
              style={[styles.filterTab, isActive && styles.filterTabActive]}
              onPress={() => setFilter(tab)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.filterTabText,
                  isActive && styles.filterTabTextActive,
                ]}
              >
                {tab}
              </Text>
              {isActive && <View style={styles.activeIndicator} />}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* 4. Alert cards & 5. Empty state */}
      {filtered.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Info size={40} color="#64748B" />
          <Text style={styles.emptyText}>No alerts match this filter</Text>
        </View>
      ) : (
        filtered.map((item) => {
          const sev = getSeverityConfig(item.severity);
          const isResolved = item.status === 'RESOLVED';
          const isAcknowledged = item.status === 'ACKNOWLEDGED';
          const isOpen = item.status === 'OPEN';

          return (
            <View
              key={item.id}
              style={[styles.alertCard, { borderLeftColor: sev.color }]}
            >
              {/* Card Header: Severity badge with AlertTriangle icon + Source */}
              <View style={styles.cardHeader}>
                <View
                  style={[
                    styles.severityBadge,
                    { backgroundColor: sev.bg, borderColor: sev.border },
                  ]}
                >
                  <AlertTriangle size={12} color={sev.color} />
                  <Text style={[styles.severityText, { color: sev.color }]}>
                    {item.severity}
                  </Text>
                </View>

                <View style={styles.sourceWrapper}>
                  <Radio size={11} color="#64748B" style={styles.sourceIcon} />
                  <Text style={styles.sourceText} numberOfLines={1}>
                    {item.source}
                  </Text>
                </View>
              </View>

              {/* Alert message text */}
              <Text style={styles.messageText}>{item.message}</Text>

              {/* Timestamp (formatted) */}
              <View style={styles.metaRow}>
                <View style={styles.timeWrapper}>
                  <Clock size={12} color="#64748B" />
                  <Text style={styles.timeText}>
                    Triggered: {formatTimestamp(item.createdAt)}
                  </Text>
                </View>
              </View>

              {/* Action buttons & Resolved badge */}
              {isOpen && (
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={styles.ackButton}
                    onPress={() => handleAcknowledge(item.id)}
                    activeOpacity={0.7}
                  >
                    <BellRing size={14} color="#FCD34D" />
                    <Text style={styles.ackButtonText}>Acknowledge</Text>
                  </TouchableOpacity>
                </View>
              )}

              {isAcknowledged && (
                <View style={styles.actionRow}>
                  <View style={styles.ackStatusPill}>
                    <Text style={styles.ackStatusPillText}>Acknowledged</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.resolveButton}
                    onPress={() => handleResolve(item.id)}
                    activeOpacity={0.7}
                  >
                    <CheckCircle2 size={14} color="#10B981" />
                    <Text style={styles.resolveButtonText}>Resolve Incident</Text>
                  </TouchableOpacity>
                </View>
              )}

              {isResolved && (
                <View style={styles.resolvedRow}>
                  <View style={styles.resolvedBadge}>
                    <CheckCircle2 size={14} color="#10B981" />
                    <Text style={styles.resolvedBadgeText}>Resolved</Text>
                  </View>
                  {item.resolvedAt && (
                    <Text style={styles.resolvedAtText}>
                      • {formatTimestamp(item.resolvedAt)}
                    </Text>
                  )}
                </View>
              )}
            </View>
          );
        })
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitleContainer: {
    flex: 1,
    marginRight: 8,
  },
  headerTitle: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  summaryLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 6,
  },
  totalBadge: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  totalBadgeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  openBadge: {
    backgroundColor: 'rgba(252, 211, 77, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(252, 211, 77, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  openBadgeText: {
    color: '#FCD34D',
    fontSize: 12,
    fontWeight: '700',
  },
  resolvedSummaryBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  resolvedSummaryBadgeText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '700',
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: '#1E293B',
    borderRadius: 10,
    padding: 4,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  filterTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    position: 'relative',
  },
  filterTabActive: {
    backgroundColor: '#0F172A',
  },
  filterTabText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  filterTabTextActive: {
    color: '#F8FAFC',
    fontWeight: '800',
  },
  activeIndicator: {
    position: 'absolute',
    bottom: 3,
    width: 24,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#3B82F6',
  },
  alertCard: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#334155',
    borderLeftWidth: 4,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  severityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    gap: 4,
  },
  severityText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  sourceWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    marginLeft: 8,
  },
  sourceIcon: {
    marginRight: 4,
  },
  sourceText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '500',
    flexShrink: 1,
  },
  messageText: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 19,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  timeWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  timeText: {
    color: '#64748B',
    fontSize: 11,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 10,
    gap: 8,
  },
  ackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: 'rgba(252, 211, 77, 0.4)',
  },
  ackButtonText: {
    color: '#FCD34D',
    fontSize: 12,
    fontWeight: '700',
  },
  ackStatusPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    marginRight: 'auto',
  },
  ackStatusPillText: {
    color: '#F59E0B',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  resolveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  resolveButtonText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '700',
  },
  resolvedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 10,
    gap: 6,
  },
  resolvedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  resolvedBadgeText: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: '700',
  },
  resolvedAtText: {
    color: '#64748B',
    fontSize: 11,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#334155',
    marginTop: 8,
    gap: 10,
  },
  emptyText: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '600',
  },
});
