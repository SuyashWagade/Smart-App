import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert as NativeAlert,
} from 'react-native';
import {
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle2,
  BellRing,
  Filter,
} from 'lucide-react-native';
import { DemoBadge } from '../../components/common/DemoBadge';
import { INITIAL_ALERTS } from '../../services/mockData';
import { Alert, AlertSeverity } from '../../types';

export const AlertsScreen = () => {
  const [alerts, setAlerts] = useState<Alert[]>(INITIAL_ALERTS);
  const [filter, setFilter] = useState<'ALL' | 'OPEN' | 'RESOLVED'>('ALL');

  const filtered =
    filter === 'ALL' ? alerts : alerts.filter((a) => (filter === 'OPEN' ? a.status !== 'RESOLVED' : a.status === 'RESOLVED'));

  const handleAcknowledge = (id: string) => {
    setAlerts(
      alerts.map((a) =>
        a.id === id ? { ...a, status: 'ACKNOWLEDGED', acknowledgedAt: new Date().toISOString() } : a
      )
    );
  };

  const handleResolve = (id: string) => {
    setAlerts(
      alerts.map((a) =>
        a.id === id ? { ...a, status: 'RESOLVED', resolvedAt: new Date().toISOString() } : a
      )
    );
    NativeAlert.alert('Incident Resolved', 'Incident marked as resolved and logged into CPCB audit ledger.');
  };

  const getSeverityStyle = (sev: AlertSeverity) => {
    switch (sev) {
      case 'CRITICAL':
        return { color: '#EF4444', bg: 'rgba(239, 68, 68, 0.15)', border: 'rgba(239, 68, 68, 0.4)' };
      case 'HIGH':
        return { color: '#F97316', bg: 'rgba(249, 115, 22, 0.15)', border: 'rgba(249, 115, 22, 0.4)' };
      case 'MEDIUM':
        return { color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.15)', border: 'rgba(245, 158, 11, 0.4)' };
      case 'INFO':
      default:
        return { color: '#3B82F6', bg: 'rgba(59, 130, 246, 0.15)', border: 'rgba(59, 130, 246, 0.4)' };
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>System Alerts & Hazards</Text>
          <Text style={styles.headerSubtitle}>Automated safety threshold triggers</Text>
        </View>
        <DemoBadge isDemo />
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        {(['ALL', 'OPEN', 'RESOLVED'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabBtn, filter === tab && styles.tabBtnActive]}
            onPress={() => setFilter(tab)}
          >
            <Text style={[styles.tabText, filter === tab && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Alert Cards List */}
      {filtered.map((item) => {
        const style = getSeverityStyle(item.severity);
        const isResolved = item.status === 'RESOLVED';
        return (
          <View key={item.id} style={[styles.card, { borderLeftColor: style.color }]}>
            <View style={styles.cardHeader}>
              <View style={[styles.sevBadge, { backgroundColor: style.bg, borderColor: style.border }]}>
                <AlertTriangle size={12} color={style.color} />
                <Text style={[styles.sevText, { color: style.color }]}>{item.severity}</Text>
              </View>
              <Text style={styles.sourceText}>{item.source}</Text>
            </View>

            <Text style={styles.messageText}>{item.message}</Text>
            <Text style={styles.timeText}>Triggered: {new Date(item.createdAt).toLocaleTimeString()}</Text>

            {!isResolved ? (
              <View style={styles.actionRow}>
                {item.status === 'OPEN' && (
                  <TouchableOpacity
                    style={styles.ackBtn}
                    onPress={() => handleAcknowledge(item.id)}
                  >
                    <Text style={styles.ackText}>Acknowledge</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={styles.resolveBtn}
                  onPress={() => handleResolve(item.id)}
                >
                  <CheckCircle2 size={14} color="#10B981" />
                  <Text style={styles.resolveText}>Resolve Incident</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.resolvedPill}>
                <CheckCircle2 size={12} color="#10B981" />
                <Text style={styles.resolvedPillText}>Resolved & Cleared</Text>
              </View>
            )}
          </View>
        );
      })}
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
  headerTitle: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: '#94A3B8',
    fontSize: 12,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  tabBtn: {
    flex: 1,
    backgroundColor: '#1E293B',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  tabBtnActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  tabText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
  },
  tabTextActive: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  card: {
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
    marginBottom: 8,
  },
  sevBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    gap: 4,
  },
  sevText: {
    fontSize: 10,
    fontWeight: '800',
  },
  sourceText: {
    color: '#64748B',
    fontSize: 11,
  },
  messageText: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    marginBottom: 6,
  },
  timeText: {
    color: '#64748B',
    fontSize: 11,
    marginBottom: 10,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 8,
  },
  ackBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#334155',
  },
  ackText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
  },
  resolveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    gap: 4,
  },
  resolveText: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: '700',
  },
  resolvedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingTop: 4,
  },
  resolvedPillText: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: '700',
  },
});

