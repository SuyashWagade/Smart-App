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
  Share2,
  Calendar,
  Building2,
  UserCheck,
  QrCode,
  Table,
  Filter,
  CheckCircle,
} from 'lucide-react-native';
import { DemoBadge } from '../../components/common/DemoBadge';
import { INITIAL_RECORDS } from '../../services/mockData';
import { BIN_COLORS } from '../../constants/binColors';
import { WasteRecord, BinCategory } from '../../types';

export const WasteRecordsScreen = () => {
  const [records, setRecords] = useState<WasteRecord[]>(INITIAL_RECORDS);
  const [filter, setFilter] = useState<'ALL' | BinCategory>('ALL');

  const filtered =
    filter === 'ALL' ? records : records.filter((r) => r.category === filter);

  const totalWeight = filtered.reduce((acc, curr) => acc + curr.weightKg, 0);

  const handleShareManifest = () => {
    Alert.alert(
      'Export CPCB Form IV Manifest',
      'Digital Manifest MAN-2026-0041 exported successfully with SHA-256 digital signature and QR verification code.',
      [{ text: 'OK' }]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Waste Records & Manifests</Text>
          <Text style={styles.headerSubtitle}>Official CPCB Form-VI Consignment Tracking</Text>
        </View>
        <DemoBadge isDemo />
      </View>

      {/* Manifest Hero Card */}
      <View style={styles.manifestHero}>
        <View style={styles.manifestHeader}>
          <View>
            <Text style={styles.manifestNumber}>CONSIGNMENT: MAN-2026-0041</Text>
            <Text style={styles.manifestSub}>Apollo Hospital Central Biohazard Vault</Text>
          </View>
          <TouchableOpacity style={styles.shareManifestBtn} onPress={handleShareManifest}>
            <Share2 size={13} color="#FFFFFF" />
            <Text style={styles.shareManifestText}>Share PDF</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.qrRow}>
          <QrCode size={36} color="#60A5FA" style={{ marginRight: 12 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.qrTitle}>CPCB Digital Tracking Barcode</Text>
            <Text style={styles.qrMeta}>
              Vehicle: AGV 01 • Auth ID: SPCB/BMW/2026/8842 • Status: IN-TRANSIT
            </Text>
          </View>
        </View>
      </View>

      {/* Filter Chips */}
      <View style={styles.filterRow}>
        {(['ALL', 'YELLOW', 'RED', 'WHITE', 'BLUE'] as const).map((cat) => {
          const active = filter === cat;
          const col = cat === 'ALL' ? '#3B82F6' : (cat === 'WHITE' ? '#E2E8F0' : BIN_COLORS[cat]?.hex ?? '#3B82F6');
          return (
            <TouchableOpacity
              key={cat}
              style={[
                styles.chip,
                active && { borderColor: col, backgroundColor: `${col}25` },
              ]}
              onPress={() => setFilter(cat)}
            >
              {cat !== 'ALL' && <View style={[styles.chipDot, { backgroundColor: col }]} />}
              <Text style={[styles.chipText, active && { color: '#F8FAFC', fontWeight: '800' }]}>
                {cat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* CPCB Waste Data Table */}
      <View style={styles.tableCard}>
        <View style={styles.tableTitleRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Table size={14} color="#60A5FA" />
            <Text style={styles.tableTitle}>CPCB LOG DATA TABLE</Text>
          </View>
          <Text style={styles.tableSubtitle}>{filtered.length} entries</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={true}>
          <View style={styles.table}>
            {/* Table Header */}
            <View style={styles.tableHeaderRow}>
              <Text style={[styles.thCell, { width: 120 }]}>CONSIGNMENT ID</Text>
              <Text style={[styles.thCell, { width: 100 }]}>BIN CATEGORY</Text>
              <Text style={[styles.thCell, { width: 85 }]}>WEIGHT (KG)</Text>
              <Text style={[styles.thCell, { width: 130 }]}>SOURCE WARD</Text>
              <Text style={[styles.thCell, { width: 120 }]}>HANDLER</Text>
              <Text style={[styles.thCell, { width: 100 }]}>TIME</Text>
            </View>

            {/* Table Body */}
            {filtered.map((rec, index) => {
              const col = rec.category === 'WHITE' ? '#E2E8F0' : BIN_COLORS[rec.category]?.hex ?? '#3B82F6';
              return (
                <View
                  key={rec.id}
                  style={[
                    styles.tableBodyRow,
                    { backgroundColor: index % 2 === 0 ? '#1E293B' : '#0F172A' },
                  ]}
                >
                  <Text style={[styles.tdCell, { width: 120, color: '#60A5FA', fontWeight: '700' }]}>
                    {rec.id}
                  </Text>
                  <View style={{ width: 100, justifyContent: 'center' }}>
                    <View style={[styles.catBadge, { backgroundColor: `${col}25` }]}>
                      <View style={[styles.smallDot, { backgroundColor: col }]} />
                      <Text style={[styles.catBadgeText, { color: col }]}>{rec.category}</Text>
                    </View>
                  </View>
                  <Text style={[styles.tdCell, { width: 85, color: '#10B981', fontWeight: '800' }]}>
                    {rec.weightKg.toFixed(1)} kg
                  </Text>
                  <Text style={[styles.tdCell, { width: 130 }]}>{rec.sourceWard}</Text>
                  <Text style={[styles.tdCell, { width: 120 }]}>{rec.handlerName}</Text>
                  <Text style={[styles.tdCell, { width: 100, color: '#94A3B8' }]}>
                    {new Date(rec.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              );
            })}
          </View>
        </ScrollView>

        {/* Table Summary Footer */}
        <View style={styles.tableFooter}>
          <Text style={styles.footerLabel}>Total Segregated Weight:</Text>
          <Text style={styles.footerValue}>{totalWeight.toFixed(1)} kg</Text>
        </View>
      </View>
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
  manifestHero: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#3B82F6',
    marginBottom: 16,
  },
  manifestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  manifestNumber: {
    color: '#60A5FA',
    fontSize: 13,
    fontWeight: '800',
  },
  manifestSub: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
  },
  shareManifestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
  },
  shareManifestText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  qrRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 10,
    padding: 10,
  },
  qrTitle: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '700',
  },
  qrMeta: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 2,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 14,
  },
  chip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E293B',
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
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
  tableCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 16,
  },
  tableTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  tableTitle: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  tableSubtitle: {
    color: '#64748B',
    fontSize: 11,
  },
  table: {
    minWidth: 655,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#334155',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  thCell: {
    color: '#F8FAFC',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  tableBodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  tdCell: {
    color: '#E2E8F0',
    fontSize: 11,
    fontWeight: '600',
  },
  catBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
    gap: 4,
  },
  smallDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  catBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  tableFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    padding: 14,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  footerLabel: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
  },
  footerValue: {
    color: '#10B981',
    fontSize: 15,
    fontWeight: '800',
  },
});
