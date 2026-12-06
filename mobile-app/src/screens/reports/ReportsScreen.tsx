import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {
  FileText,
  Download,
  Share2,
  Search,
  Clock,
  User,
  Shield,
  ChevronRight,
  FileCheck,
} from 'lucide-react-native';
import { DemoBadge } from '../../components/common/DemoBadge';

export const ReportsScreen = () => {
  const [tab, setTab] = useState<'REPORTS' | 'AUDIT'>('REPORTS');
  const [searchText, setSearchText] = useState('');

  const reports = [
    {
      id: 'REP-01',
      title: 'Daily CPCB Biohazard Summary',
      description: 'Complete segregation log with category weights and handler attestation',
      date: '2026-11-20',
      size: '1.2 MB',
      type: 'PDF',
      status: 'Ready',
    },
    {
      id: 'REP-02',
      title: 'Weekly Sharps & Cytotoxic Audit',
      description: 'White bin puncture-proof container inspections and disposal chain',
      date: '2026-11-18',
      size: '2.4 MB',
      type: 'PDF',
      status: 'Ready',
    },
    {
      id: 'REP-03',
      title: 'Monthly SPCB Return (Form IV)',
      description: 'State Pollution Control Board official monthly return document',
      date: '2026-11-01',
      size: '4.8 MB',
      type: 'PDF',
      status: 'Ready',
    },
    {
      id: 'REP-04',
      title: 'AI Classification Accuracy Report',
      description: 'YOLOv8n model performance, false-positive analysis, retrain metrics',
      date: '2026-11-15',
      size: '890 KB',
      type: 'CSV',
      status: 'Ready',
    },
  ];

  const auditLogs = [
    {
      time: '10:45 AM',
      user: 'Dr. Suresh Mehta',
      role: 'SUPERVISOR',
      action: 'Approved Red Plastic Batch REC-2026-0980',
      type: 'APPROVAL',
    },
    {
      time: '09:20 AM',
      user: 'Vikram Joshi',
      role: 'HANDLER',
      action: 'Overrode AI Category on Chemo Residue to Yellow Bin',
      type: 'OVERRIDE',
    },
    {
      time: '08:15 AM',
      user: 'System (ESP32)',
      role: 'SYSTEM',
      action: 'Automatic Tare of 4-Channel Load Cells completed',
      type: 'SYSTEM',
    },
    {
      time: '07:30 AM',
      user: 'Admin Officer',
      role: 'ADMIN',
      action: 'Generated Daily CPCB Biohazard Summary Report',
      type: 'REPORT',
    },
    {
      time: 'Yesterday 11:50 PM',
      user: 'System (MQTT)',
      role: 'SYSTEM',
      action: 'Nightly sensor calibration run on HC-SR04 ultrasonic array',
      type: 'SYSTEM',
    },
  ];

  const getActionColor = (type: string) => {
    switch (type) {
      case 'APPROVAL': return '#10B981';
      case 'OVERRIDE': return '#F59E0B';
      case 'SYSTEM': return '#3B82F6';
      case 'REPORT': return '#8B5CF6';
      default: return '#94A3B8';
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Reports & Audit Logs</Text>
          <Text style={styles.headerSubtitle}>CPCB Form-IV & Compliance Trail</Text>
        </View>
        <DemoBadge isDemo />
      </View>

      {/* Tab Switcher */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tabBtn, tab === 'REPORTS' && styles.tabBtnActive]}
          onPress={() => setTab('REPORTS')}
        >
          <FileText size={14} color={tab === 'REPORTS' ? '#FFFFFF' : '#94A3B8'} />
          <Text style={[styles.tabText, tab === 'REPORTS' && styles.tabTextActive]}>
            Export Reports
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabBtn, tab === 'AUDIT' && styles.tabBtnActive]}
          onPress={() => setTab('AUDIT')}
        >
          <Shield size={14} color={tab === 'AUDIT' ? '#FFFFFF' : '#94A3B8'} />
          <Text style={[styles.tabText, tab === 'AUDIT' && styles.tabTextActive]}>
            Audit Trail
          </Text>
        </TouchableOpacity>
      </View>

      {tab === 'REPORTS' ? (
        <>
          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.generateBtn}
              onPress={() => Alert.alert('Generating Report', 'Daily CPCB summary report will be generated and exported as PDF.')}
            >
              <FileCheck size={16} color="#FFFFFF" />
              <Text style={styles.generateBtnText}>Generate New Report</Text>
            </TouchableOpacity>
          </View>

          {/* Report Cards */}
          {reports.map((r) => (
            <View key={r.id} style={styles.reportCard}>
              <View style={styles.reportIconBox}>
                <FileText size={22} color="#3B82F6" />
              </View>
              <View style={styles.reportContent}>
                <Text style={styles.reportTitle}>{r.title}</Text>
                <Text style={styles.reportDesc}>{r.description}</Text>
                <View style={styles.reportMeta}>
                  <Text style={styles.metaText}>{r.date}</Text>
                  <View style={styles.metaDot} />
                  <Text style={styles.metaText}>{r.size}</Text>
                  <View style={styles.metaDot} />
                  <Text style={styles.metaText}>{r.type}</Text>
                </View>
              </View>
              <View style={styles.reportActions}>
                <TouchableOpacity
                  style={styles.dlBtn}
                  onPress={() => Alert.alert('Download', `Downloading ${r.title}...`)}
                >
                  <Download size={14} color="#FFFFFF" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.shareBtn}
                  onPress={() => Alert.alert('Share', `Sharing ${r.title}...`)}
                >
                  <Share2 size={14} color="#3B82F6" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </>
      ) : (
        <>
          {/* Audit Log Table */}
          <View style={styles.tableCard}>
            <View style={styles.tableHeader}>
              <Text style={[styles.thText, { flex: 1.2 }]}>TIME</Text>
              <Text style={[styles.thText, { flex: 1.5 }]}>USER</Text>
              <Text style={[styles.thText, { flex: 2.5 }]}>ACTION</Text>
            </View>
            {auditLogs.map((log, i) => (
              <View
                key={i}
                style={[
                  styles.tableRow,
                  { backgroundColor: i % 2 === 0 ? '#1E293B' : '#0F172A' },
                ]}
              >
                <View style={{ flex: 1.2 }}>
                  <Text style={styles.cellText}>{log.time}</Text>
                </View>
                <View style={{ flex: 1.5 }}>
                  <Text style={styles.cellText}>{log.user}</Text>
                  <View style={[styles.rolePill, { backgroundColor: `${getActionColor(log.type)}20` }]}>
                    <Text style={[styles.roleText, { color: getActionColor(log.type) }]}>
                      {log.role}
                    </Text>
                  </View>
                </View>
                <View style={{ flex: 2.5 }}>
                  <Text style={styles.cellText}>{log.action}</Text>
                  <View style={[styles.typeBadge, { borderColor: getActionColor(log.type) }]}>
                    <Text style={[styles.typeText, { color: getActionColor(log.type) }]}>
                      {log.type}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </>
      )}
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
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E293B',
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 8,
  },
  tabBtnActive: { backgroundColor: '#3B82F6', borderColor: '#3B82F6' },
  tabText: { color: '#94A3B8', fontSize: 13, fontWeight: '700' },
  tabTextActive: { color: '#FFFFFF', fontWeight: '800' },
  quickActions: { marginBottom: 14 },
  generateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  generateBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  reportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  reportIconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  reportContent: { flex: 1 },
  reportTitle: { color: '#F8FAFC', fontSize: 13, fontWeight: '700' },
  reportDesc: { color: '#94A3B8', fontSize: 11, marginTop: 2, lineHeight: 16 },
  reportMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 6,
  },
  metaText: { color: '#64748B', fontSize: 10, fontWeight: '600' },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#475569',
  },
  reportActions: { gap: 6, marginLeft: 8 },
  dlBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  tableCard: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#334155',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#334155',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  thText: {
    color: '#F8FAFC',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  tableRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  cellText: {
    color: '#E2E8F0',
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 16,
  },
  rolePill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 3,
  },
  roleText: { fontSize: 9, fontWeight: '800' },
  typeBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
    borderWidth: 1,
  },
  typeText: { fontSize: 9, fontWeight: '800' },
});
