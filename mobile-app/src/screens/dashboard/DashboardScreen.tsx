import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {
  Scale,
  Trash2,
  Navigation,
  BrainCircuit,
  Activity,
  TrendingUp,
  PieChart as PieIcon,
  BarChart3,
  Sparkles,
} from 'lucide-react-native';
import { BarChart, LineChart, PieChart } from 'react-native-gifted-charts';
import { KPICard } from '../../components/common/KPICard';
import { DemoBadge } from '../../components/common/DemoBadge';
import { INITIAL_KPIS, RECENT_ACTIVITIES } from '../../services/mockData';
import { BIN_COLORS } from '../../constants/binColors';

const screenWidth = Dimensions.get('window').width;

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

  // Gifted Charts Data - Category Breakdown
  const categoryBarData = [
    {
      value: 58.4,
      label: 'Yellow',
      frontColor: BIN_COLORS.YELLOW.hex,
      topLabelComponent: () => <Text style={styles.chartValueLabel}>58.4kg</Text>,
    },
    {
      value: 46.2,
      label: 'Red',
      frontColor: BIN_COLORS.RED.hex,
      topLabelComponent: () => <Text style={styles.chartValueLabel}>46.2kg</Text>,
    },
    {
      value: 14.8,
      label: 'White',
      frontColor: '#E2E8F0',
      topLabelComponent: () => <Text style={styles.chartValueLabel}>14.8kg</Text>,
    },
    {
      value: 23.4,
      label: 'Blue',
      frontColor: BIN_COLORS.BLUE.hex,
      topLabelComponent: () => <Text style={styles.chartValueLabel}>23.4kg</Text>,
    },
  ];

  // Gifted Charts Data - 7 Day Trend
  const lineTrendData = [
    { value: 122, label: 'Thu', dataPointText: '122' },
    { value: 145, label: 'Fri', dataPointText: '145' },
    { value: 130, label: 'Sat', dataPointText: '130' },
    { value: 108, label: 'Sun', dataPointText: '108' },
    { value: 152, label: 'Mon', dataPointText: '152' },
    { value: 139, label: 'Tue', dataPointText: '139' },
    { value: 143, label: 'Today', dataPointText: '143' },
  ];

  // Gifted Charts Data - Category Proportion Donut
  const pieCategoryData = [
    { value: 58.4, color: BIN_COLORS.YELLOW.hex, text: '41%' },
    { value: 46.2, color: BIN_COLORS.RED.hex, text: '32%' },
    { value: 14.8, color: '#E2E8F0', text: '10%' },
    { value: 23.4, color: BIN_COLORS.BLUE.hex, text: '17%' },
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
          <Text style={styles.headerTitle}>Operations Command</Text>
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
            subtitle="YOLOv8n ONNX Model"
            accentColor="#8B5CF6"
            icon={<BrainCircuit size={18} color="#8B5CF6" />}
          />
        </View>
      </View>

      {/* CPCB Category Breakdown - React Native Gifted Charts */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.titleRow}>
            <BarChart3 size={16} color="#3B82F6" />
            <Text style={styles.cardTitle}>CPCB CATEGORY BREAKDOWN (KG)</Text>
          </View>
          <Text style={styles.cardSubtitle}>Total 142.8 kg today</Text>
        </View>

        <View style={styles.chartWrapper}>
          <BarChart
            data={categoryBarData}
            barWidth={36}
            spacing={28}
            noOfSections={4}
            barBorderRadius={6}
            frontColor="#3B82F6"
            yAxisThickness={1}
            xAxisThickness={1}
            yAxisColor="#334155"
            xAxisColor="#334155"
            yAxisTextStyle={{ color: '#94A3B8', fontSize: 10 }}
            xAxisLabelTextStyle={{ color: '#CBD5E1', fontSize: 11, fontWeight: '700' }}
            rulesColor="#334155"
            rulesType="dashed"
            maxValue={70}
            isAnimated
            animationDuration={600}
            height={160}
            width={screenWidth - 90}
          />
        </View>

        {/* Category Legend & Pills */}
        <View style={styles.legendContainer}>
          <View style={styles.legendPill}>
            <View style={[styles.colorDot, { backgroundColor: BIN_COLORS.YELLOW.hex }]} />
            <Text style={styles.legendText}>Yellow: 58.4 kg (Infectious)</Text>
          </View>
          <View style={styles.legendPill}>
            <View style={[styles.colorDot, { backgroundColor: BIN_COLORS.RED.hex }]} />
            <Text style={styles.legendText}>Red: 46.2 kg (Pathological)</Text>
          </View>
          <View style={styles.legendPill}>
            <View style={[styles.colorDot, { backgroundColor: '#E2E8F0' }]} />
            <Text style={styles.legendText}>White: 14.8 kg (Sharps)</Text>
          </View>
          <View style={styles.legendPill}>
            <View style={[styles.colorDot, { backgroundColor: BIN_COLORS.BLUE.hex }]} />
            <Text style={styles.legendText}>Blue: 23.4 kg (Glassware)</Text>
          </View>
        </View>
      </View>

      {/* 7-Day Trend Visualizer with Gifted LineChart */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.titleRow}>
            <TrendingUp size={16} color="#10B981" />
            <Text style={styles.cardTitle}>7-DAY COLLECTION TREND (KG)</Text>
          </View>
          <Text style={styles.cardSubtitle}>Avg: 134 kg/day</Text>
        </View>

        <View style={styles.chartWrapper}>
          <LineChart
            data={lineTrendData}
            height={150}
            width={screenWidth - 90}
            color="#10B981"
            thickness={3}
            startFillColor="rgba(16, 185, 129, 0.3)"
            endFillColor="rgba(16, 185, 129, 0.01)"
            startOpacity={0.9}
            endOpacity={0.2}
            areaChart
            yAxisColor="#334155"
            xAxisColor="#334155"
            yAxisTextStyle={{ color: '#94A3B8', fontSize: 10 }}
            xAxisLabelTextStyle={{ color: '#CBD5E1', fontSize: 10, fontWeight: '600' }}
            rulesColor="#334155"
            rulesType="dashed"
            dataPointsColor="#10B981"
            dataPointsRadius={4}
            textColor="#60A5FA"
            textFontSize={10}
            noOfSections={4}
            maxValue={180}
            isAnimated
          />
        </View>
      </View>

      {/* Category Ratio Donut */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.titleRow}>
            <PieIcon size={16} color="#F59E0B" />
            <Text style={styles.cardTitle}>WASTE SEGREGATION RATIO</Text>
          </View>
        </View>
        <View style={styles.donutRow}>
          <PieChart
            data={pieCategoryData}
            donut
            innerRadius={45}
            radius={65}
            innerCircleColor="#1E293B"
            centerLabelComponent={() => (
              <View style={{ alignItems: 'center' }}>
                <Text style={{ color: '#F8FAFC', fontWeight: '800', fontSize: 14 }}>143 kg</Text>
                <Text style={{ color: '#94A3B8', fontSize: 9 }}>Total</Text>
              </View>
            )}
          />
          <View style={{ flex: 1, marginLeft: 20, gap: 6 }}>
            <View style={styles.pieLegendRow}>
              <View style={[styles.colorDot, { backgroundColor: BIN_COLORS.YELLOW.hex }]} />
              <Text style={styles.pieLegendText}>Yellow (Infectious): 41%</Text>
            </View>
            <View style={styles.pieLegendRow}>
              <View style={[styles.colorDot, { backgroundColor: BIN_COLORS.RED.hex }]} />
              <Text style={styles.pieLegendText}>Red (Plastics): 32%</Text>
            </View>
            <View style={styles.pieLegendRow}>
              <View style={[styles.colorDot, { backgroundColor: '#E2E8F0' }]} />
              <Text style={styles.pieLegendText}>White (Sharps): 10%</Text>
            </View>
            <View style={styles.pieLegendRow}>
              <View style={[styles.colorDot, { backgroundColor: BIN_COLORS.BLUE.hex }]} />
              <Text style={styles.pieLegendText}>Blue (Glass/Pharma): 17%</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Live Activity Stream */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.titleRow}>
            <Activity size={16} color="#10B981" />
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  chartWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  chartValueLabel: {
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 4,
  },
  legendContainer: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 10,
    gap: 6,
  },
  legendPill: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  legendText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '600',
  },
  donutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  pieLegendRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pieLegendText: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '600',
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
