import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import {
  Trash2,
  AlertTriangle,
  Gauge,
  Scale,
  Pause,
  Play,
  Activity,
  Layers,
} from 'lucide-react-native';
import { PieChart } from 'react-native-gifted-charts';
import { BinTile } from '../../components/bins/BinTile';
import { DemoBadge } from '../../components/common/DemoBadge';
import { INITIAL_BINS } from '../../services/mockData';
import { BIN_COLORS } from '../../constants/binColors';
import { BinCategory, Bin } from '../../types';

interface FilterOption {
  key: 'ALL' | BinCategory;
  label: string;
  color: string;
}

const FILTER_OPTIONS: FilterOption[] = [
  { key: 'ALL', label: 'ALL', color: '#3B82F6' },
  { key: 'YELLOW', label: 'YELLOW', color: BIN_COLORS.YELLOW.hex },
  { key: 'RED', label: 'RED', color: BIN_COLORS.RED.hex },
  { key: 'WHITE', label: 'WHITE', color: BIN_COLORS.WHITE.hex },
  { key: 'BLUE', label: 'BLUE', color: BIN_COLORS.BLUE.hex },
];

export const MonitorScreen = () => {
  const [bins, setBins] = useState<Bin[]>(INITIAL_BINS);
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | BinCategory>('ALL');
  const [isLiveTelemetry, setIsLiveTelemetry] = useState(true);

  // Periodic sensor telemetry simulation (HX711 load cells & HC-SR04 ultrasonic tick)
  useEffect(() => {
    if (!isLiveTelemetry) return;
    const interval = setInterval(() => {
      setBins((prev) =>
        prev.map((bin) => {
          // Simulated weight sensor jitter (±0.15 kg)
          const weightJitter = (Math.random() - 0.48) * 0.2;
          const newWeight = Math.max(0.5, +(bin.weightKg + weightJitter).toFixed(1));

          // Occasional slight fill jitter (±1%)
          const fillJitter = Math.random() > 0.65 ? (Math.random() > 0.5 ? 1 : -1) : 0;
          const newFill = Math.min(100, Math.max(5, bin.fillPercent + fillJitter));

          return {
            ...bin,
            weightKg: newWeight,
            fillPercent: newFill,
            status: newFill >= 80 ? 'FULL' : 'OK',
            updatedAt: new Date().toISOString(),
          };
        })
      );
    }, 3500);

    return () => clearInterval(interval);
  }, [isLiveTelemetry]);

  // Derived metrics for summary cards
  const totalBins = bins.length;
  const fullBinsCount = bins.filter((b) => b.fillPercent > 80).length;
  const avgFill = useMemo(() => {
    if (bins.length === 0) return 0;
    const sum = bins.reduce((acc, b) => acc + b.fillPercent, 0);
    return Math.round(sum / bins.length);
  }, [bins]);

  const totalWeight = useMemo(() => {
    return bins.reduce((acc, b) => acc + b.weightKg, 0);
  }, [bins]);

  // Category weight breakdown for PieChart
  const categoryWeights = useMemo(() => {
    const weights: Record<BinCategory, number> = {
      YELLOW: 0,
      RED: 0,
      WHITE: 0,
      BLUE: 0,
    };
    bins.forEach((b) => {
      if (weights[b.category] !== undefined) {
        weights[b.category] += b.weightKg;
      }
    });
    return weights;
  }, [bins]);

  const totalCategoryWeight = useMemo(() => {
    return (
      categoryWeights.YELLOW +
      categoryWeights.RED +
      categoryWeights.WHITE +
      categoryWeights.BLUE || 1
    );
  }, [categoryWeights]);

  // Pie chart data slices with bin colors and percentage text
  const pieData = useMemo(() => {
    const categories: BinCategory[] = ['YELLOW', 'RED', 'WHITE', 'BLUE'];
    return categories.map((cat) => {
      const weight = categoryWeights[cat];
      const pct = Math.round((weight / totalCategoryWeight) * 100);
      const isDark = cat === 'YELLOW' || cat === 'WHITE';
      return {
        value: +weight.toFixed(1),
        color: BIN_COLORS[cat].hex,
        text: `${pct}%`,
        textColor: isDark ? '#0F172A' : '#F8FAFC',
        textSize: 10,
        fontWeight: 'bold',
      };
    });
  }, [categoryWeights, totalCategoryWeight]);

  // Filtered bins
  const filteredBins = useMemo(() => {
    return selectedFilter === 'ALL'
      ? bins
      : bins.filter((b) => b.category === selectedFilter);
  }, [bins, selectedFilter]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* 1. Header: Real-time Bins Monitor + bin count subtitle + DemoBadge */}
      <View style={styles.header}>
        <View style={styles.headerTitleGroup}>
          <Text style={styles.headerTitle}>Real-time Bins Monitor</Text>
          <Text style={styles.headerSubtitle}>
            {totalBins} Active Bins • Ultrasonic & Load-Cell Telemetry
          </Text>
        </View>
        <DemoBadge isDemo />
      </View>

      {/* 2. Summary stats row: 4 small metric cards across top */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <View style={[styles.summaryIconBox, { backgroundColor: 'rgba(59, 130, 246, 0.15)' }]}>
            <Trash2 size={13} color="#3B82F6" />
          </View>
          <Text style={styles.summaryValue}>{totalBins}</Text>
          <Text style={styles.summaryLabel} numberOfLines={1}>Total Bins</Text>
        </View>

        <View style={styles.summaryCard}>
          <View style={[styles.summaryIconBox, { backgroundColor: 'rgba(239, 68, 68, 0.15)' }]}>
            <AlertTriangle size={13} color="#EF4444" />
          </View>
          <Text style={[styles.summaryValue, styles.redValue]}>{fullBinsCount}</Text>
          <Text style={styles.summaryLabel} numberOfLines={1}>Full (&gt;80%)</Text>
        </View>

        <View style={styles.summaryCard}>
          <View style={[styles.summaryIconBox, { backgroundColor: 'rgba(56, 189, 248, 0.15)' }]}>
            <Gauge size={13} color="#38BDF8" />
          </View>
          <View style={styles.gaugeValueRow}>
            <Text style={[styles.summaryValue, styles.gaugeValue]}>{avgFill}</Text>
            <Text style={styles.gaugePercentSign}>%</Text>
          </View>
          <Text style={styles.summaryLabel} numberOfLines={1}>Average Fill</Text>
        </View>

        <View style={styles.summaryCard}>
          <View style={[styles.summaryIconBox, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
            <Scale size={13} color="#10B981" />
          </View>
          <View style={styles.weightValueRow}>
            <Text style={[styles.summaryValue, styles.greenValue]}>
              {totalWeight.toFixed(1)}
            </Text>
            <Text style={styles.weightUnit}>kg</Text>
          </View>
          <Text style={styles.summaryLabel} numberOfLines={1}>Total Weight</Text>
        </View>
      </View>

      {/* 3. Filter bar: ALL | YELLOW | RED | WHITE | BLUE chips */}
      <View style={styles.filterBar}>
        {FILTER_OPTIONS.map((opt) => {
          const active = selectedFilter === opt.key;
          return (
            <TouchableOpacity
              key={opt.key}
              style={[
                styles.chip,
                active && {
                  borderColor: opt.color,
                  backgroundColor: `${opt.color}22`,
                },
              ]}
              onPress={() => setSelectedFilter(opt.key)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.chipDot,
                  { backgroundColor: opt.color },
                  opt.key === 'WHITE' && styles.whiteChipDot,
                ]}
              />
              <Text
                style={[
                  styles.chipText,
                  active && { color: '#F8FAFC', fontWeight: '800' },
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* 4. Live status indicator: green dot + feed status / pause toggle */}
      <View style={styles.liveStatusBar}>
        <View style={styles.liveIndicator}>
          <View
            style={[
              styles.pingDot,
              { backgroundColor: isLiveTelemetry ? '#10B981' : '#64748B' },
            ]}
          />
          <View>
            <Text style={styles.liveText}>
              {isLiveTelemetry ? 'MQTT WebSocket Feed Active' : 'MQTT Feed Paused'}
            </Text>
            <Text style={styles.liveSubtext}>
              {isLiveTelemetry ? 'Port 1883 • Sensor updates 3.5s' : 'Telemetry polling suspended'}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => setIsLiveTelemetry((prev) => !prev)}
          style={[styles.pauseBtn, !isLiveTelemetry && styles.resumeBtn]}
          activeOpacity={0.7}
        >
          {isLiveTelemetry ? (
            <>
              <Pause size={12} color="#94A3B8" />
              <Text style={styles.pauseBtnText}>Pause</Text>
            </>
          ) : (
            <>
              <Play size={12} color="#10B981" />
              <Text style={[styles.pauseBtnText, { color: '#10B981' }]}>Resume</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* 5. PieChart showing weight distribution by category */}
      <View style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <View style={styles.chartTitleRow}>
            <Layers size={15} color="#38BDF8" style={styles.chartHeaderIcon} />
            <Text style={styles.chartTitle}>WEIGHT DISTRIBUTION BY CATEGORY</Text>
          </View>
          <Text style={styles.chartSubtitle}>Real-time load cell metrics</Text>
        </View>

        <View style={styles.pieRow}>
          <View style={styles.pieChartContainer}>
            <PieChart
              data={pieData}
              donut
              radius={68}
              innerRadius={46}
              innerCircleColor="#1E293B"
              showText
              centerLabelComponent={() => (
                <View style={styles.pieCenter}>
                  <Text style={styles.pieCenterValue}>{totalWeight.toFixed(1)}</Text>
                  <Text style={styles.pieCenterLabel}>kg total</Text>
                </View>
              )}
            />
          </View>

          <View style={styles.legendCol}>
            {(['YELLOW', 'RED', 'WHITE', 'BLUE'] as const).map((cat) => {
              const weight = categoryWeights[cat];
              const pct = Math.round((weight / totalCategoryWeight) * 100);
              const info = BIN_COLORS[cat];
              return (
                <View key={cat} style={styles.legendItem}>
                  <View
                    style={[
                      styles.legendDot,
                      { backgroundColor: info.hex },
                      cat === 'WHITE' && styles.whiteChipDot,
                    ]}
                  />
                  <View style={styles.legendInfo}>
                    <View style={styles.legendLabelRow}>
                      <Text style={styles.legendCatName}>{cat}</Text>
                      <Text style={styles.legendWeight}>
                        {weight.toFixed(1)} kg ({pct}%)
                      </Text>
                    </View>
                    <Text style={styles.legendSub} numberOfLines={1}>
                      {info.label}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* 6. Bin Tiles Grid */}
      <View style={styles.binGridSection}>
        <View style={styles.gridHeaderRow}>
          <Text style={styles.gridHeaderTitle}>
            {selectedFilter === 'ALL' ? 'ALL MONITORED BINS' : `${selectedFilter} BINS`}
          </Text>
          <View style={styles.gridCountBadge}>
            <Text style={styles.gridCountText}>
              {filteredBins.length} {filteredBins.length === 1 ? 'bin' : 'bins'}
            </Text>
          </View>
        </View>

        {filteredBins.length === 0 ? (
          <View style={styles.emptyState}>
            <Trash2 size={36} color="#475569" />
            <Text style={styles.emptyStateTitle}>No Bins in this Category</Text>
            <Text style={styles.emptyStateSubtitle}>
              Select another filter chip above to view monitored bins.
            </Text>
          </View>
        ) : (
          filteredBins.map((bin) => <BinTile key={bin.id} bin={bin} />)
        )}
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
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitleGroup: {
    flex: 1,
    marginRight: 10,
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
  // Summary Stats Row (4 Metric Cards)
  summaryRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#334155',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  summaryIconBox: {
    width: 26,
    height: 26,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  summaryValue: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 2,
  },
  redValue: {
    color: '#EF4444',
  },
  greenValue: {
    color: '#10B981',
  },
  gaugeValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  gaugeValue: {
    color: '#38BDF8',
    fontVariant: ['tabular-nums'],
  },
  gaugePercentSign: {
    color: '#38BDF8',
    fontSize: 10,
    fontWeight: '700',
    marginLeft: 1,
  },
  weightValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  weightUnit: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '700',
    marginLeft: 2,
  },
  summaryLabel: {
    color: '#94A3B8',
    fontSize: 9.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  // Filter bar
  filterBar: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  chip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E293B',
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#334155',
  },
  chipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  whiteChipDot: {
    borderWidth: 0.75,
    borderColor: '#CBD5E1',
  },
  chipText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
  },
  // Live Status Bar
  liveStatusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  pingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 10,
  },
  liveText: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '700',
  },
  liveSubtext: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 1,
  },
  pauseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 5,
    borderWidth: 1,
    borderColor: '#334155',
  },
  resumeBtn: {
    borderColor: 'rgba(16, 185, 129, 0.4)',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  pauseBtnText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
  },
  // Pie Chart Card
  chartCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  chartHeader: {
    marginBottom: 14,
  },
  chartTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chartHeaderIcon: {
    marginRight: 6,
  },
  chartTitle: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  chartSubtitle: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 2,
  },
  pieRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pieChartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pieCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pieCenterValue: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '800',
  },
  pieCenterLabel: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '600',
  },
  legendCol: {
    flex: 1,
    marginLeft: 18,
    gap: 9,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    marginTop: 3,
  },
  legendInfo: {
    flex: 1,
  },
  legendLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  legendCatName: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '700',
  },
  legendWeight: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '700',
  },
  legendSub: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 1,
  },
  // Bin Tiles Grid Section
  binGridSection: {
    marginTop: 4,
  },
  gridHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  gridHeaderTitle: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  gridCountBadge: {
    backgroundColor: '#334155',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  gridCountText: {
    color: '#E2E8F0',
    fontSize: 11,
    fontWeight: '700',
  },
  emptyState: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#334155',
    marginVertical: 12,
  },
  emptyStateTitle: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 12,
  },
  emptyStateSubtitle: {
    color: '#64748B',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
});
