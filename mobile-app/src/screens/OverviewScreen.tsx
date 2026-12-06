import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Scale, PackageCheck, Activity } from 'lucide-react-native';
import { theme } from '../theme';
import { useRobotStore } from '../store/robotStore';
import { HeaderBar } from '../components/HeaderBar';
import { RobotStatusCard } from '../components/RobotStatusCard';
import { MissionProgressCard } from '../components/MissionProgressCard';
import { BinLevelCard } from '../components/BinLevelCard';
import { SensorStatusCard } from '../components/SensorStatusCard';
import { TelemetryChart } from '../components/TelemetryChart';
import { SkeletonCard } from '../components/SkeletonCard';

export const OverviewScreen: React.FC = () => {
  const {
    telemetry,
    bins,
    sensors,
    wasteLogs,
    isLoading,
    refreshTelemetry,
    dataMode,
  } = useRobotStore();

  const weeklyTrend = [
    { label: 'Mon', value: 31.2, color: theme.colors.secondary },
    { label: 'Tue', value: 36.8, color: theme.colors.secondary },
    { label: 'Wed', value: 29.5, color: theme.colors.secondary },
    { label: 'Thu', value: 42.1, color: theme.colors.secondary },
    { label: 'Fri', value: 34.4, color: theme.colors.secondary },
    { label: 'Sat', value: 28.0, color: theme.colors.secondary },
    { label: 'Today', value: telemetry.collectedTodayKg, color: theme.colors.primary },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <HeaderBar
        title="MedBot Command"
        subtitle={
          dataMode === 'DEMO'
            ? 'Simulated Robotics Telemetry'
            : 'Live Facility Telemetry'
        }
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refreshTelemetry}
            tintColor={theme.colors.primary}
          />
        }
      >
        {isLoading ? (
          <View style={styles.skeletonGroup}>
            <SkeletonCard height={150} />
            <SkeletonCard height={110} />
            <SkeletonCard height={140} />
          </View>
        ) : (
          <>
            {/* Prominent Robot Status Card */}
            <RobotStatusCard telemetry={telemetry} />

            {/* Collection Weight KPIs */}
            <View style={styles.kpiRow}>
              <View style={styles.kpiCard}>
                <View style={styles.kpiHeader}>
                  <PackageCheck size={15} color={theme.colors.primary} />
                  <Text style={styles.kpiLabel}>COLLECTED TODAY</Text>
                </View>
                <View style={styles.kpiValueRow}>
                  <Text style={styles.kpiValue}>
                    {telemetry.collectedTodayKg.toFixed(1)}
                  </Text>
                  <Text style={styles.kpiUnit}>kg</Text>
                </View>
              </View>

              <View style={styles.kpiCard}>
                <View style={styles.kpiHeader}>
                  <Scale size={15} color={theme.colors.success} />
                  <Text style={styles.kpiLabel}>ONBOARD WEIGHT</Text>
                </View>
                <View style={styles.kpiValueRow}>
                  <Text style={styles.kpiValue}>
                    {telemetry.totalWeightKg.toFixed(1)}
                  </Text>
                  <Text style={styles.kpiUnit}>kg</Text>
                </View>
              </View>
            </View>

            {/* Mission Progress */}
            <Text style={styles.sectionTitle}>Active Mission</Text>
            <MissionProgressCard mission={telemetry.mission} />

            {/* Waste Bin Capacity Levels */}
            <Text style={styles.sectionTitle}>Segregated Bin Capacities</Text>
            <View style={styles.grid}>
              {bins.map((bin) => (
                <BinLevelCard key={bin.category} bin={bin} />
              ))}
            </View>

            {/* Sensor Summary */}
            <Text style={styles.sectionTitle}>Subsystem Sensors</Text>
            <View style={styles.grid}>
              {sensors.map((sensor) => (
                <SensorStatusCard key={sensor.id} sensor={sensor} />
              ))}
            </View>

            {/* Collection Statistics Chart */}
            <TelemetryChart
              title="7-Day Collection Volume"
              subtitle="Daily facility total (kg)"
              data={weeklyTrend}
              unit="kg"
            />

            {/* Recent Activity */}
            <View style={styles.activityCard}>
              <View style={styles.activityHeader}>
                <Activity size={16} color={theme.colors.primary} />
                <Text style={styles.activityTitle}>Recent Collection Activity</Text>
              </View>

              {wasteLogs.slice(0, 4).map((log) => (
                <View key={log.id} style={styles.activityRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.activityMain}>
                      {log.id} • {log.category} ({log.weightKg.toFixed(2)} kg)
                    </Text>
                    <Text style={styles.activitySub}>
                      {log.location} • {log.handler}
                    </Text>
                  </View>
                  <Text style={styles.activityTime}>
                    {new Date(log.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl,
  },
  skeletonGroup: {
    gap: theme.spacing.md,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: '700',
    marginTop: theme.spacing.xs,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
  },
  kpiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  kpiLabel: {
    color: theme.colors.textSecondary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  kpiValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  kpiValue: {
    color: theme.colors.text,
    fontSize: theme.typography.sensorValue,
    fontWeight: '800',
  },
  kpiUnit: {
    color: theme.colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  activityCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: theme.spacing.md,
  },
  activityTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.cardTitle,
    fontWeight: '700',
  },
  activityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  activityMain: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  activitySub: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  activityTime: {
    color: theme.colors.textMuted,
    fontSize: 11,
  },
});

