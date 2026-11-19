import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Trash2, Filter, RefreshCw, AlertCircle } from 'lucide-react-native';
import { INITIAL_BINS } from '../../services/mockData';
import { BinTile } from '../../components/bins/BinTile';
import { DemoBadge } from '../../components/common/DemoBadge';
import { BinCategory, Bin } from '../../types';
import { BIN_COLORS } from '../../constants/binColors';

export const MonitorScreen = () => {
  const [bins, setBins] = useState<Bin[]>(INITIAL_BINS);
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | BinCategory>('ALL');
  const [isLiveTelemetry, setIsLiveTelemetry] = useState(true);

  // Periodic sensor telemetry simulation (HX711 & HC-SR04 live tick)
  useEffect(() => {
    if (!isLiveTelemetry) return;
    const interval = setInterval(() => {
      setBins((prev) =>
        prev.map((bin) => {
          // slight random jitter on weight/fill
          const weightJitter = (Math.random() - 0.45) * 0.1;
          const newWeight = Math.max(0.5, +(bin.weightKg + weightJitter).toFixed(1));
          return {
            ...bin,
            weightKg: newWeight,
            updatedAt: new Date().toISOString(),
          };
        })
      );
    }, 4000);
    return () => clearInterval(interval);
  }, [isLiveTelemetry]);

  const filteredBins =
    selectedFilter === 'ALL'
      ? bins
      : bins.filter((b) => b.category === selectedFilter);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Real-time Bins Monitor</Text>
          <Text style={styles.headerSubtitle}>
            {bins.length} Active Sensors • Ultrasonic & Load-Cell Telemetry
          </Text>
        </View>
        <DemoBadge isDemo />
      </View>

      {/* Filter Chips Bar */}
      <View style={styles.filterBar}>
        {(['ALL', 'YELLOW', 'RED', 'WHITE', 'BLUE'] as const).map((cat) => {
          const active = selectedFilter === cat;
          const color = cat === 'ALL' ? '#3B82F6' : (BIN_COLORS as any)[cat]?.hex ?? '#3B82F6';
          return (
            <TouchableOpacity
              key={cat}
              style={[
                styles.chip,
                active && { borderColor: color, backgroundColor: `${color}25` },
              ]}
              onPress={() => setSelectedFilter(cat)}
            >
              {cat !== 'ALL' && (
                <View style={[styles.chipDot, { backgroundColor: color }]} />
              )}
              <Text
                style={[
                  styles.chipText,
                  active && { color: '#F8FAFC', fontWeight: '800' },
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Live Stream Status */}
      <View style={styles.liveStatusBar}>
        <View style={styles.liveIndicator}>
          <View style={[styles.pingDot, { backgroundColor: isLiveTelemetry ? '#10B981' : '#64748B' }]} />
          <Text style={styles.liveText}>
            {isLiveTelemetry ? 'MQTT WebSocket Feed Active (1883)' : 'Telemetry Paused'}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setIsLiveTelemetry(!isLiveTelemetry)}
          style={styles.pauseBtn}
        >
          <RefreshCw size={12} color="#60A5FA" />
          <Text style={styles.pauseBtnText}>{isLiveTelemetry ? 'Pause' : 'Resume'}</Text>
        </TouchableOpacity>
      </View>

      {/* Bin Tiles Grid */}
      {filteredBins.map((bin) => (
        <BinTile key={bin.id} bin={bin} />
      ))}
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
    marginRight: 4,
  },
  chipText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
  },
  liveStatusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 8,
  },
  liveText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
  },
  pauseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pauseBtnText: {
    color: '#60A5FA',
    fontSize: 11,
    fontWeight: '700',
  },
});

