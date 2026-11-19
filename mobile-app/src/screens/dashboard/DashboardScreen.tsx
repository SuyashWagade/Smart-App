import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import {
  Scale,
  Trash2,
  Navigation,
  BrainCircuit,
  AlertTriangle,
  Activity,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react-native';
import { KPICard } from '../../components/common/KPICard';
import { DemoBadge } from '../../components/common/DemoBadge';
import { INITIAL_KPIS, RECENT_ACTIVITIES } from '../../services/mockData';
import { BIN_COLORS } from '../../constants/binColors';

export const DashboardScreen = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [kpis, setKpis] = useState(INITIAL_KPIS);

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 600));
    setKpis((prev) => ({
      ...prev,
      collectedTodayKg: +(prev.collectedTodayKg + 0.6).toFixed(1),
    }));
    setRefreshing(false);
  };

  const categoryWeights = [
    { cat: 'YELLOW', weight: 58.4, pct: 41 },
    { cat: 'RED', weight: 46.2, pct: 32 },
    { cat: 'WHITE', weight: 14.8, pct: 10 },
    { cat: 'BLUE', weight: 23.4, pct: 17 },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#3B82F6" />}
    >
      {/* Top Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Operations Center</Text>
          <Text style={styles.headerSubtitle}>Real-time hospital waste monitoring</Text>
        </View>
        <DemoBadge isDemo />
      </View>

      {/* KPI Cards Grid */}
      <View style={styles.kpiGrid}>
        <View style={styles.kpiCol}>
          <KPICard
            title="Collected Today"
            value={kpis.collectedTodayKg}
            unit="kg"
            subtitle="+8.4% vs yesterday"
            accentColor="#10B981"
            icon={<Scale size={18} color="#10B981" />}
          />
        </View>
        <View style={styles.kpiCol}>
          <KPICard
            title="Bins >80% Full"
            value={kpis.binsNearFullCount}
            unit="bins"
            subtitle="Immediate action req."
            accentColor="#EF4444"
            icon={<Trash2 size={18} color="#EF4444" />}
          />
        </View>
      </View>

      <View style={styles.kpiGrid}>
        <View style={styles.kpiCol}>
          <KPICard
            title="Active Robots"
            value={kpis.activeVehiclesCount}
            unit="online"
            subtitle="AGV 01 & AGV 02"
            accentColor="#3B82F6"
            icon={<Navigation size={18} color="#3B82F6" />}
          />
        </View>
        <View style={styles.kpiCol}>
          <KPICard
            title="AI Accuracy"
            value={kpis.aiAccuracyPercent}
            unit="%"
            subtitle="YOLOv8n ONNX model"
            accentColor="#8B5CF6"
            icon={<BrainCircuit size={18} color="#8B5CF6" />}
          />
        </View>
      </View>

      {/* Category Weight Breakdown */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>CPCB CATEGORY BREAKDOWN</Text>
          <Text style={styles.cardSubtitle}>Total 142.8 kg today</Text>
        </View>

        {categoryWeights.map((item) => {
          const color = (BIN_COLORS as any)[item.cat]?.hex ?? '#3B82F6';
          return (
            <View key={item.cat} style={styles.barItem}>
              <View style={styles.barTop}>
                <View style={styles.barLabelRow}>
                  <View style={[styles.colorDot, { backgroundColor: color }]} />
                  <Text style={styles.catName}>{item.cat} BIN</Text>
                </View>
                <Text style={styles.catWeight}>
                  {item.weight} kg ({item.pct}%)
                </Text>
              </View>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${item.pct * 2}%`, backgroundColor: color }]} />
              </View>
            </View>
          );
        })}
      </View>

      {/* 7-Day Trend Visualizer */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TrendingUp size={16} color="#3B82F6" style={{ marginRight: 6 }} />
            <Text style={styles.cardTitle}>7-DAY COLLECTION TREND</Text>
          </View>
          <Text style={styles.cardSubtitle}>Avg: 135 kg/day</Text>
        </View>

        <View style={styles.trendRow}>
          {[
            { day: 'Thu', val: 122 },
            { day: 'Fri', val: 145 },
            { day: 'Sat', val: 130 },
            { day: 'Sun', val: 108 },
            { day: 'Mon', val: 152 },
            { day: 'Tue', val: 139 },
            { day: 'Today', val: 143, active: true },
          ].map((d, i) => (
            <View key={i} style={styles.trendCol}>
              <View style={styles.trendBarTrack}>
                <View
                  style={[
                    styles.trendBarFill,
                    {
                      height: `${(d.val / 160) * 100}%`,
                      backgroundColor: d.active ? '#3B82F6' : '#475569',
                    },
                  ]}
                />
              </View>
              <Text style={[styles.trendDay, d.active && { color: '#60A5FA', fontWeight: '800' }]}>
                {d.day}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Live Activity Feed */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Activity size={16} color="#10B981" style={{ marginRight: 6 }} />
            <Text style={styles.cardTitle}>LIVE ACTIVITY STREAM</Text>
          </View>
          <Text style={styles.cardSubtitle}>Socket.io Real-time</Text>
        </View>

        {RECENT_ACTIVITIES.map((act) => (
          <View key={act.id} style={styles.activityItem}>
            <View
              style={[
                styles.activityDot,
                {
                  backgroundColor:
                    act.severity === 'CRITICAL'
                      ? '#EF4444'
                      : act.severity === 'MEDIUM'
                      ? '#F59E0B'
                      : '#3B82F6',
                },
              ]}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.activityMessage}>{act.message}</Text>
              <Text style={styles.activityTime}>{act.timestamp}</Text>
            </View>
          </View>
        ))}
      </View>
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
  kpiGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  kpiCol: {
    flex: 1,
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  cardTitle: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  cardSubtitle: {
    color: '#64748B',
    fontSize: 11,
  },
  barItem: {
    marginBottom: 12,
  },
  barTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  barLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  catName: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '700',
  },
  catWeight: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  barTrack: {
    height: 6,
    backgroundColor: '#0F172A',
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: 6,
    borderRadius: 3,
  },
  trendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 100,
    paddingTop: 10,
  },
  trendCol: {
    alignItems: 'center',
    flex: 1,
  },
  trendBarTrack: {
    width: 14,
    height: 70,
    backgroundColor: '#0F172A',
    borderRadius: 7,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  trendBarFill: {
    width: 14,
    borderRadius: 7,
  },
  trendDay: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 6,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 5,
    marginRight: 10,
  },
  activityMessage: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 18,
  },
  activityTime: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 2,
  },
});

