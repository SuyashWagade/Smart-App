import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Download, Calendar } from 'lucide-react-native';
import { theme } from '../theme';
import { useRobotStore } from '../store/robotStore';
import { HeaderBar } from '../components/HeaderBar';
import { WasteCategoryChip } from '../components/WasteCategoryChip';
import { TelemetryChart } from '../components/TelemetryChart';
import { WASTE_CATEGORIES, WasteCategoryId } from '../constants/wasteCategories';

export const WasteLogsScreen: React.FC = () => {
  const { wasteLogs } = useRobotStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | WasteCategoryId>('ALL');
  const [dateFilter, setDateFilter] = useState<'ALL' | 'TODAY' | 'LAST_24H'>('ALL');

  const filteredLogs = useMemo(() => {
    const now = Date.now();
    return wasteLogs.filter((log) => {
      if (selectedCategory !== 'ALL' && log.category !== selectedCategory) return false;
      if (dateFilter === 'LAST_24H') {
        if (now - new Date(log.timestamp).getTime() > 86_400_000) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          log.id.toLowerCase().includes(q) ||
          log.location.toLowerCase().includes(q) ||
          log.handler.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [wasteLogs, selectedCategory, dateFilter, searchQuery]);

  const categoryTotals = useMemo(() => {
    const sums: Record<WasteCategoryId, number> = {
      YELLOW: 0,
      RED: 0,
      WHITE: 0,
      BLUE: 0,
    };
    filteredLogs.forEach((l) => {
      sums[l.category] += l.weightKg;
    });
    return [
      { label: 'Yellow', value: sums.YELLOW, color: WASTE_CATEGORIES.YELLOW.color },
      { label: 'Red', value: sums.RED, color: WASTE_CATEGORIES.RED.color },
      { label: 'White', value: sums.WHITE, color: WASTE_CATEGORIES.WHITE.color },
      { label: 'Blue', value: sums.BLUE, color: WASTE_CATEGORIES.BLUE.color },
    ];
  }, [filteredLogs]);

  const handleExport = (format: 'CSV' | 'PDF') => {
    Alert.alert(
      `Export ${format} Report`,
      `Prepared ${filteredLogs.length} verified records for ${format} export via backend compliance service.`
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <HeaderBar
        title="Waste Collection Logs"
        subtitle={`${filteredLogs.length} recorded consignments`}
      />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* Search & Export Row */}
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Search size={16} color={theme.colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search ID, ward, handler..."
              placeholderTextColor={theme.colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <TouchableOpacity
            style={styles.exportBtn}
            onPress={() => handleExport('CSV')}
          >
            <Download size={15} color={theme.colors.primary} />
            <Text style={styles.exportText}>CSV</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.exportBtn}
            onPress={() => handleExport('PDF')}
          >
            <Download size={15} color={theme.colors.primary} />
            <Text style={styles.exportText}>PDF</Text>
          </TouchableOpacity>
        </View>

        {/* Category Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
          {(['ALL', 'YELLOW', 'RED', 'WHITE', 'BLUE'] as const).map((cat) => (
            <WasteCategoryChip
              key={cat}
              category={cat}
              selected={selectedCategory === cat}
              onPress={() => setSelectedCategory(cat)}
            />
          ))}
        </ScrollView>

        {/* Date Filter Pills */}
        <View style={styles.dateRow}>
          <Calendar size={14} color={theme.colors.textSecondary} />
          {([
            { id: 'ALL', label: 'All Time' },
            { id: 'TODAY', label: 'Today' },
            { id: 'LAST_24H', label: 'Last 24h' },
          ] as const).map((df) => (
            <TouchableOpacity
              key={df.id}
              style={[styles.datePill, dateFilter === df.id && styles.datePillActive]}
              onPress={() => setDateFilter(df.id)}
            >
              <Text
                style={[
                  styles.dateText,
                  dateFilter === df.id && styles.dateTextActive,
                ]}
              >
                {df.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Category Distribution Chart */}
        <TelemetryChart
          title="Category Distribution"
          subtitle="Filtered weight share"
          data={categoryTotals}
          unit="kg"
          variant="donut"
        />

        {/* Records List */}
        <Text style={styles.sectionTitle}>Collection Records</Text>
        {filteredLogs.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No matching records</Text>
            <Text style={styles.emptySub}>Try clearing your search or category filter.</Text>
          </View>
        ) : (
          <View style={styles.tableCard}>
            {filteredLogs.map((log, index) => {
              const cfg = WASTE_CATEGORIES[log.category];
              return (
                <View
                  key={log.id}
                  style={[
                    styles.logRow,
                    index > 0 && {
                      borderTopWidth: 1,
                      borderTopColor: theme.colors.border,
                    },
                  ]}
                >
                  <View style={styles.logTop}>
                    <View style={styles.logIdGroup}>
                      <View style={[styles.catDot, { backgroundColor: cfg.color }]} />
                      <Text style={styles.logId}>{log.id}</Text>
                      <View style={[styles.catTag, { backgroundColor: cfg.bgTint }]}>
                        <Text style={[styles.catTagText, { color: cfg.color }]}>
                          {cfg.shortLabel}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.weightVal}>{log.weightKg.toFixed(2)} kg</Text>
                  </View>

                  <View style={styles.logMetaRow}>
                    <Text style={styles.logMeta}>{log.location}</Text>
                    <Text style={styles.logMeta}>
                      Conf: {Math.round(log.confidence * 100)}% • {log.status}
                    </Text>
                  </View>
                  <Text style={styles.logTime}>
                    {new Date(log.timestamp).toLocaleString()} • {log.handler}
                  </Text>
                </View>
              );
            })}
          </View>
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
  searchRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: theme.colors.text,
    fontSize: 13,
    paddingVertical: 10,
  },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: 12,
    gap: 4,
  },
  exportText: {
    color: theme.colors.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  chipsRow: {
    gap: theme.spacing.sm,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  datePill: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: theme.radius.sm,
  },
  datePillActive: {
    borderColor: theme.colors.primary,
    backgroundColor: 'rgba(34, 211, 238, 0.14)',
  },
  dateText: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  dateTextActive: {
    color: theme.colors.primary,
    fontWeight: '800',
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: '700',
  },
  emptyBox: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.xxl,
    alignItems: 'center',
  },
  emptyTitle: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  emptySub: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  tableCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: theme.spacing.lg,
  },
  logRow: {
    paddingVertical: theme.spacing.md,
    gap: 4,
  },
  logTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logIdGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  catDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  logId: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: '800',
  },
  catTag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  catTagText: {
    fontSize: 10,
    fontWeight: '800',
  },
  weightVal: {
    color: theme.colors.success,
    fontSize: 14,
    fontWeight: '800',
  },
  logMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  logMeta: {
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
  logTime: {
    color: theme.colors.textMuted,
    fontSize: 11,
  },
});

