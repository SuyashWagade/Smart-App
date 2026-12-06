import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import {
  BarChart3,
  TrendingUp,
  Calendar,
  Filter,
  Building2,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react-native';
import { BarChart, PieChart } from 'react-native-gifted-charts';
import { DemoBadge } from '../../components/common/DemoBadge';
import { BIN_COLORS } from '../../constants/binColors';

export const AnalyticsScreen = () => {
  const [timeRange, setTimeRange] = useState<'WEEK' | 'MONTH' | 'QUARTER'>('MONTH');

  // Weekly collection data
  const weeklyData = [
    { value: 890, label: 'W1', frontColor: '#3B82F6' },
    { value: 1040, label: 'W2', frontColor: '#3B82F6' },
    { value: 980, label: 'W3', frontColor: '#60A5FA' },
    { value: 1120, label: 'W4', frontColor: '#3B82F6' },
  ];

  // Category pie data
  const categoryPieData = [
    { value: 1680, color: BIN_COLORS.YELLOW.hex, text: '42%', textColor: '#0F172A' },
    { value: 1280, color: BIN_COLORS.RED.hex, text: '32%', textColor: '#FFFFFF' },
    { value: 400, color: '#E5E7EB', text: '10%', textColor: '#0F172A' },
    { value: 640, color: BIN_COLORS.BLUE.hex, text: '16%', textColor: '#FFFFFF' },
  ];

  // Ward distribution
  const wardData = [
    { ward: 'ICU Ward A', kg: 420, pct: 38, trend: 'up' as const },
    { ward: 'Emergency Trauma', kg: 380, pct: 34, trend: 'up' as const },
    { ward: 'Operation Theatres', kg: 210, pct: 19, trend: 'down' as const },
    { ward: 'General Ward Block B', kg: 110, pct: 9, trend: 'down' as const },
  ];

  // KPI summary
  const kpis = [
    { label: 'Total Collected', value: '4,030 kg', change: '+12%', up: true },
    { label: 'Avg Daily', value: '134.3 kg', change: '+8%', up: true },
    { label: 'Segregation Accuracy', value: '97.4%', change: '+2.1%', up: true },
    { label: 'Incidents', value: '3', change: '-40%', up: false },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Waste Analytics</Text>
          <Text style={styles.headerSubtitle}>Historical Segregation Trends & Insights</Text>
        </View>
        <DemoBadge isDemo />
      </View>

      {/* Time Range Filter */}
      <View style={styles.filterRow}>
        {(['WEEK', 'MONTH', 'QUARTER'] as const).map((range) => (
          <TouchableOpacity
            key={range}
            style={[styles.filterBtn, timeRange === range && styles.filterBtnActive]}
            onPress={() => setTimeRange(range)}
          >
            <Calendar size={12} color={timeRange === range ? '#FFFFFF' : '#94A3B8'} />
            <Text style={[styles.filterText, timeRange === range && styles.filterTextActive]}>
              {range}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* KPI Summary Cards */}
      <View style={styles.kpiGrid}>
        {kpis.map((kpi, i) => (
          <View key={i} style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>{kpi.label}</Text>
            <Text style={styles.kpiValue}>{kpi.value}</Text>
            <View style={styles.kpiTrend}>
              {kpi.up ? (
                <ArrowUpRight size={12} color="#10B981" />
              ) : (
                <ArrowDownRight size={12} color="#EF4444" />
              )}
              <Text style={[styles.kpiChange, { color: kpi.up ? '#10B981' : '#EF4444' }]}>
                {kpi.change}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* Monthly Collection Bar Chart */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.titleRow}>
            <BarChart3 size={16} color="#3B82F6" />
            <Text style={styles.cardTitle}> MONTHLY COLLECTION</Text>
          </View>
          <Text style={styles.cardSubtitle}>Total: 4,030 kg</Text>
        </View>
        <BarChart
          data={weeklyData}
          barWidth={40}
          spacing={30}
          noOfSections={4}
          barBorderRadius={6}
          yAxisColor="#334155"
          xAxisColor="#334155"
          yAxisTextStyle={{ color: '#94A3B8', fontSize: 10 }}
          xAxisLabelTextStyle={{ color: '#94A3B8', fontSize: 10 }}
          backgroundColor="#1E293B"
          rulesColor="#334155"
          maxValue={1400}
          isAnimated
        />
      </View>

      {/* Category Distribution Pie */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>CATEGORY DISTRIBUTION</Text>
          <Text style={styles.cardSubtitle}>By Weight (kg)</Text>
        </View>
        <View style={styles.pieRow}>
          <PieChart
            data={categoryPieData}
            donut
            innerRadius={45}
            radius={70}
            innerCircleColor="#1E293B"
            centerLabelComponent={() => (
              <View style={styles.pieCenter}>
                <Text style={styles.pieCenterValue}>4,030</Text>
                <Text style={styles.pieCenterLabel}>kg total</Text>
              </View>
            )}
          />
          <View style={styles.legendCol}>
            {[
              { cat: 'YELLOW', label: 'Infectious', kg: '1,680' },
              { cat: 'RED', label: 'Pathological', kg: '1,280' },
              { cat: 'WHITE', label: 'Sharps', kg: '400' },
              { cat: 'BLUE', label: 'Pharmaceutical', kg: '640' },
            ].map((item) => (
              <View key={item.cat} style={styles.legendItem}>
                <View
                  style={[
                    styles.legendDot,
                    { backgroundColor: (BIN_COLORS as any)[item.cat]?.hex ?? '#3B82F6' },
                  ]}
                />
                <View>
                  <Text style={styles.legendLabel}>{item.cat}</Text>
                  <Text style={styles.legendSub}>{item.label} • {item.kg} kg</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Ward Distribution */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.titleRow}>
            <Building2 size={16} color="#F59E0B" />
            <Text style={styles.cardTitle}> WARD BREAKDOWN</Text>
          </View>
        </View>
        {wardData.map((w, i) => (
          <View key={i} style={styles.wardRow}>
            <View style={styles.wardInfo}>
              <Text style={styles.wardName}>{w.ward}</Text>
              <View style={styles.wardBarTrack}>
                <View
                  style={[styles.wardBarFill, { width: `${w.pct * 2.5}%` }]}
                />
              </View>
            </View>
            <View style={styles.wardStats}>
              <Text style={styles.wardKg}>{w.kg} kg</Text>
              <View style={styles.wardTrend}>
                {w.trend === 'up' ? (
                  <ArrowUpRight size={10} color="#10B981" />
                ) : (
                  <ArrowDownRight size={10} color="#F59E0B" />
                )}
                <Text style={styles.wardPct}>{w.pct}%</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  content: { padding: 16, paddingBottom: 40 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: { color: '#F8FAFC', fontSize: 20, fontWeight: '800' },
  headerSubtitle: { color: '#94A3B8', fontSize: 12 },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  filterBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E293B',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 6,
  },
  filterBtnActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  filterText: { color: '#94A3B8', fontSize: 12, fontWeight: '700' },
  filterTextActive: { color: '#FFFFFF', fontWeight: '800' },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  kpiCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  kpiLabel: { color: '#64748B', fontSize: 10, fontWeight: '700' },
  kpiValue: { color: '#F8FAFC', fontSize: 18, fontWeight: '800', marginTop: 4 },
  kpiTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 4,
  },
  kpiChange: { fontSize: 11, fontWeight: '700' },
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTitle: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  cardSubtitle: { color: '#64748B', fontSize: 11 },
  pieRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pieCenter: { alignItems: 'center' },
  pieCenterValue: { color: '#F8FAFC', fontSize: 18, fontWeight: '800' },
  pieCenterLabel: { color: '#94A3B8', fontSize: 10 },
  legendCol: { flex: 1, marginLeft: 20, gap: 10 },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendLabel: { color: '#F8FAFC', fontSize: 12, fontWeight: '700' },
  legendSub: { color: '#94A3B8', fontSize: 10 },
  wardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  wardInfo: { flex: 1, marginRight: 12 },
  wardName: { color: '#E2E8F0', fontSize: 13, fontWeight: '600', marginBottom: 4 },
  wardBarTrack: {
    height: 4,
    backgroundColor: '#0F172A',
    borderRadius: 2,
    overflow: 'hidden',
  },
  wardBarFill: {
    height: 4,
    backgroundColor: '#3B82F6',
    borderRadius: 2,
  },
  wardStats: { alignItems: 'flex-end' },
  wardKg: { color: '#60A5FA', fontSize: 14, fontWeight: '800' },
  wardTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 2,
  },
  wardPct: { color: '#94A3B8', fontSize: 10, fontWeight: '700' },
});
