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
  FileCheck2,
  Share2,
  Download,
  Calendar,
  Building2,
  UserCheck,
  Scale,
  QrCode,
} from 'lucide-react-native';
import { DemoBadge } from '../../components/common/DemoBadge';
import { INITIAL_RECORDS } from '../../services/mockData';
import { BIN_COLORS } from '../../constants/binColors';

export const WasteRecordsScreen = () => {
  const [records] = useState(INITIAL_RECORDS);

  const handleShareManifest = (manifestId: string) => {
    Alert.alert(
      'CPCB Manifest Generated',
      `Manifest ${manifestId} formatted as official Form-VI Biomedical Waste Transfer Document.\nReady for export & digital QR signature.`
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Waste Records & Manifests</Text>
          <Text style={styles.headerSubtitle}>CPCB Form-VI Compliance Transfer Logs</Text>
        </View>
        <DemoBadge isDemo />
      </View>

      {/* Manifest Summary Card */}
      <View style={styles.manifestHero}>
        <View style={styles.manifestHeader}>
          <View>
            <Text style={styles.manifestNumber}>CURRENT BATCH: MAN-2026-0041</Text>
            <Text style={styles.manifestSub}>Certified by Hospital Bio-Safety Officer</Text>
          </View>
          <TouchableOpacity
            style={styles.shareManifestBtn}
            onPress={() => handleShareManifest('MAN-2026-0041')}
          >
            <Share2 size={14} color="#FFFFFF" />
            <Text style={styles.shareManifestText}>Export PDF</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.qrRow}>
          <QrCode size={36} color="#60A5FA" />
          <View style={{ marginLeft: 12, flex: 1 }}>
            <Text style={styles.qrTitle}>CPCB Digital Tracking Barcode</Text>
            <Text style={styles.qrMeta}>Scanned at Central Waste Storage Room • GPS Geo-fenced</Text>
          </View>
        </View>
      </View>

      {/* Waste Logs List */}
      <Text style={styles.sectionTitle}>INDIVIDUAL CONSIGNMENT RECORDS</Text>
      {records.map((rec) => {
        const color = (BIN_COLORS as any)[rec.category]?.hex ?? '#3B82F6';
        return (
          <View key={rec.id} style={[styles.card, { borderLeftColor: color }]}>
            <View style={styles.cardTop}>
              <View style={styles.titleRow}>
                <View style={[styles.dot, { backgroundColor: color }]} />
                <Text style={styles.recId}>{rec.id}</Text>
                <View style={[styles.catBadge, { backgroundColor: `${color}25` }]}>
                  <Text style={[styles.catText, { color }]}>{rec.category} BIN</Text>
                </View>
              </View>
              <Text style={styles.weightText}>{rec.weightKg.toFixed(1)} kg</Text>
            </View>

            <View style={styles.detailsGrid}>
              <View style={styles.detailItem}>
                <Building2 size={12} color="#64748B" />
                <Text style={styles.detailLabel}>Source: </Text>
                <Text style={styles.detailValue}>{rec.sourceWard}</Text>
              </View>

              <View style={styles.detailItem}>
                <Building2 size={12} color="#64748B" />
                <Text style={styles.detailLabel}>Target: </Text>
                <Text style={styles.detailValue}>{rec.destination}</Text>
              </View>

              <View style={styles.detailItem}>
                <UserCheck size={12} color="#64748B" />
                <Text style={styles.detailLabel}>Handler: </Text>
                <Text style={styles.detailValue}>{rec.handlerName}</Text>
              </View>

              <View style={styles.detailItem}>
                <Calendar size={12} color="#64748B" />
                <Text style={styles.detailLabel}>Time: </Text>
                <Text style={styles.detailValue}>{new Date(rec.createdAt).toLocaleTimeString()}</Text>
              </View>
            </View>
          </View>
        );
      })}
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
  manifestHero: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#3B82F6',
    marginBottom: 18,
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
  sectionTitle: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#334155',
    borderLeftWidth: 4,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  recId: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '800',
    marginRight: 8,
  },
  catBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  catText: {
    fontSize: 10,
    fontWeight: '800',
  },
  weightText: {
    color: '#10B981',
    fontSize: 15,
    fontWeight: '800',
  },
  detailsGrid: {
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 8,
    gap: 4,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailLabel: {
    color: '#64748B',
    fontSize: 11,
    marginLeft: 4,
  },
  detailValue: {
    color: '#E2E8F0',
    fontSize: 11,
    fontWeight: '600',
  },
});

