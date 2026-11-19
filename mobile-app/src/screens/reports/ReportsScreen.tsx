import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { FileText, Download, Share2, ShieldAlert } from 'lucide-react-native';
import { DemoBadge } from '../../components/common/DemoBadge';

export const ReportsScreen = () => {
  const [tab, setTab] = useState<'REPORTS' | 'AUDIT'>('REPORTS');

  const reports = [
    { id: 'REP-01', title: 'Daily CPCB Biohazard Summary', date: '2026-11-20', size: '1.2 MB' },
    { id: 'REP-02', title: 'Weekly Sharps & Cytotoxic Audit', date: '2026-11-18', size: '2.4 MB' },
    { id: 'REP-03', title: 'Monthly State Pollution Control Board Return', date: '2026-11-01', size: '4.8 MB' },
  ];

  const auditLogs = [
    { time: '10:45 AM', user: 'Dr. Suresh Mehta', action: 'Approved Red Plastic Batch REC-2026-0980' },
    { time: '09:20 AM', user: 'Vikram Joshi', action: 'Overrode AI Category on Chemo Residue to Yellow Bin' },
    { time: '08:15 AM', user: 'System (ESP32)', action: 'Automatic Tare of 4-Channel Load Cells' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Compliance Reports</Text>
          <Text style={styles.headerSubtitle}>Official CPCB Form-IV & Annual Returns</Text>
        </View>
        <DemoBadge isDemo />
      </View>

      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tabBtn, tab === 'REPORTS' && styles.tabBtnActive]}
          onPress={() => setTab('REPORTS')}
        >
          <Text style={[styles.tabText, tab === 'REPORTS' && styles.tabTextActive]}>Export Reports</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabBtn, tab === 'AUDIT' && styles.tabBtnActive]}
          onPress={() => setTab('AUDIT')}
        >
          <Text style={[styles.tabText, tab === 'AUDIT' && styles.tabTextActive]}>Audit Trail</Text>
        </TouchableOpacity>
      </View>

      {tab === 'REPORTS' ? (
        reports.map((r) => (
          <View key={r.id} style={styles.card}>
            <View style={styles.reportRow}>
              <FileText size={20} color="#3B82F6" />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.reportTitle}>{r.title}</Text>
                <Text style={styles.reportMeta}>Generated: {r.date} • {r.size}</Text>
              </View>
              <TouchableOpacity
                style={styles.downloadBtn}
                onPress={() => Alert.alert('Downloading PDF', `Generating official report ${r.id}...`)}
              >
                <Download size={14} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        ))
      ) : (
        auditLogs.map((log, i) => (
          <View key={i} style={styles.card}>
            <Text style={styles.logTime}>{log.time} • {log.user}</Text>
            <Text style={styles.logAction}>{log.action}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  content: { padding: 16, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  headerTitle: { color: '#F8FAFC', fontSize: 20, fontWeight: '800' },
  headerSubtitle: { color: '#94A3B8', fontSize: 12 },
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  tabBtn: { flex: 1, backgroundColor: '#1E293B', paddingVertical: 10, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
  tabBtnActive: { backgroundColor: '#3B82F6', borderColor: '#3B82F6' },
  tabText: { color: '#94A3B8', fontSize: 12, fontWeight: '700' },
  tabTextActive: { color: '#FFFFFF', fontWeight: '800' },
  card: { backgroundColor: '#1E293B', borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#334155' },
  reportRow: { flexDirection: 'row', alignItems: 'center' },
  reportTitle: { color: '#F8FAFC', fontSize: 13, fontWeight: '700' },
  reportMeta: { color: '#64748B', fontSize: 11, marginTop: 2 },
  downloadBtn: { width: 32, height: 32, borderRadius: 8, backgroundColor: '#3B82F6', alignItems: 'center', justifyContent: 'center' },
  logTime: { color: '#60A5FA', fontSize: 11, fontWeight: '700' },
  logAction: { color: '#E2E8F0', fontSize: 12, marginTop: 2 },
});

