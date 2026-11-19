import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Trash2, Plus, RefreshCw, AlertTriangle } from 'lucide-react-native';
import { DemoBadge } from '../../components/common/DemoBadge';
import { INITIAL_BINS } from '../../services/mockData';
import { BinTile } from '../../components/bins/BinTile';

export const BinManagementScreen = () => {
  const [bins, setBins] = useState(INITIAL_BINS);

  const handleEmptyAllFullBins = () => {
    setBins(bins.map((b) => (b.fillPercent > 80 ? { ...b, fillPercent: 0, weightKg: 0.2, status: 'OK' } : b)));
    Alert.alert('Biohazard Collection Complete', 'Selected full bins marked as emptied & tared.');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Bin Fleet Management</Text>
          <Text style={styles.headerSubtitle}>RFID & Sensor Tagged Hospital Bins</Text>
        </View>
        <DemoBadge isDemo />
      </View>

      <TouchableOpacity style={styles.actionBtn} onPress={handleEmptyAllFullBins}>
        <RefreshCw size={16} color="#FFFFFF" />
        <Text style={styles.actionBtnText}>Tare & Empty Full Bins (&gt;80%)</Text>
      </TouchableOpacity>

      {bins.map((b) => (
        <BinTile key={b.id} bin={b} />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  content: { padding: 16, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  headerTitle: { color: '#F8FAFC', fontSize: 20, fontWeight: '800' },
  headerSubtitle: { color: '#94A3B8', fontSize: 12 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#2563EB', paddingVertical: 12, borderRadius: 10, marginBottom: 14, gap: 8 },
  actionBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
});

