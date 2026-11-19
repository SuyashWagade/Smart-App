import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Cpu, Wifi, WifiOff, Battery, Clock } from 'lucide-react-native';
import { DemoBadge } from '../../components/common/DemoBadge';
import { INITIAL_DEVICES } from '../../services/mockData';

export const DevicesScreen = () => {
  const [devices] = useState(INITIAL_DEVICES);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Sensors & Hardware Nodes</Text>
          <Text style={styles.headerSubtitle}>ESP32 • Load Cells • HC-SR04 • RPi Edge AI</Text>
        </View>
        <DemoBadge isDemo />
      </View>

      {devices.map((dev) => (
        <View key={dev.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.titleRow}>
              <View style={styles.iconCircle}>
                <Cpu size={16} color="#3B82F6" />
              </View>
              <View>
                <Text style={styles.devName}>{dev.name}</Text>
                <Text style={styles.devId}>{dev.id} • {dev.type}</Text>
              </View>
            </View>
            <View style={[styles.badge, dev.online ? styles.badgeOnline : styles.badgeOffline]}>
              {dev.online ? <Wifi size={12} color="#10B981" /> : <WifiOff size={12} color="#EF4444" />}
              <Text style={[styles.badgeText, { color: dev.online ? '#10B981' : '#EF4444' }]}>
                {dev.online ? 'CONNECTED' : 'OFFLINE'}
              </Text>
            </View>
          </View>

          <View style={styles.metaGrid}>
            <View style={styles.metaItem}>
              <Clock size={12} color="#64748B" />
              <Text style={styles.metaLabel}>Last Ping: </Text>
              <Text style={styles.metaVal}>{dev.lastSeen}</Text>
            </View>
            {dev.batteryPercent !== null && (
              <View style={styles.metaItem}>
                <Battery size={12} color="#10B981" />
                <Text style={styles.metaLabel}>Battery: </Text>
                <Text style={styles.metaVal}>{dev.batteryPercent}%</Text>
              </View>
            )}
          </View>

          {dev.metadata && (
            <View style={styles.infoBox}>
              {Object.entries(dev.metadata).map(([k, v]) => (
                <Text key={k} style={styles.infoText}>
                  • {k}: {String(v)}
                </Text>
              ))}
            </View>
          )}
        </View>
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
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  devName: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '800',
  },
  devId: {
    color: '#64748B',
    fontSize: 11,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  badgeOnline: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
  },
  badgeOffline: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  metaGrid: {
    flexDirection: 'row',
    gap: 16,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 8,
    marginBottom: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaLabel: {
    color: '#64748B',
    fontSize: 11,
    marginLeft: 4,
  },
  metaVal: {
    color: '#E2E8F0',
    fontSize: 11,
    fontWeight: '700',
  },
  infoBox: {
    backgroundColor: '#0F172A',
    padding: 8,
    borderRadius: 6,
  },
  infoText: {
    color: '#94A3B8',
    fontSize: 10,
    fontFamily: 'monospace',
  },
});

