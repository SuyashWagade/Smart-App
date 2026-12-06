import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, CheckCircle2 } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { theme } from '../theme';
import { useRobotStore } from '../store/robotStore';
import { AlertCard } from '../components/AlertCard';

export const AlertsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { alerts, acknowledgeAlert, resolveAlert } = useRobotStore();
  const [filter, setFilter] = useState<'ALL' | 'OPEN' | 'RESOLVED'>('ALL');

  const filtered = alerts.filter((a) => {
    if (filter === 'OPEN') return !a.resolved;
    if (filter === 'RESOLVED') return a.resolved;
    return true;
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft size={18} color={theme.colors.text} />
        </TouchableOpacity>
        <View>
          <Text style={styles.title}>Safety Alerts & Faults</Text>
          <Text style={styles.subtitle}>
            {alerts.filter((a) => !a.resolved).length} active notifications
          </Text>
        </View>
      </View>

      <View style={styles.filterRow}>
        {(['ALL', 'OPEN', 'RESOLVED'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabBtn, filter === tab && styles.tabBtnActive]}
            onPress={() => setFilter(tab)}
          >
            <Text style={[styles.tabText, filter === tab && styles.tabTextActive]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {filtered.length === 0 ? (
          <View style={styles.emptyBox}>
            <CheckCircle2 size={32} color={theme.colors.success} />
            <Text style={styles.emptyTitle}>All Clear</Text>
            <Text style={styles.emptySub}>No alerts match the selected filter.</Text>
          </View>
        ) : (
          filtered.map((item) => (
            <AlertCard
              key={item.id}
              alert={item}
              onAcknowledge={acknowledgeAlert}
              onResolve={resolveAlert}
            />
          ))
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: '800',
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.caption,
  },
  filterRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.sm,
  },
  tabBtn: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 9,
    borderRadius: theme.radius.md,
    alignItems: 'center',
  },
  tabBtnActive: {
    borderColor: theme.colors.primary,
    backgroundColor: 'rgba(34, 211, 238, 0.14)',
  },
  tabText: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  tabTextActive: {
    color: theme.colors.primary,
    fontWeight: '800',
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl,
  },
  emptyBox: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.xxl,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  emptySub: {
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
});

