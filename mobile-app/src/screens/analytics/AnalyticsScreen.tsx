import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { BarChart3, TrendingUp, PieChart } from 'lucide-react-native';
import { DemoBadge } from '../../components/common/DemoBadge';

export const AnalyticsScreen = () => {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Waste Analytics</Text>
          <Text style={styles.headerSubtitle}>Historical Segregation Trends & Audit Insights</Text>
        </View>
        <DemoBadge isDemo />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>MONTHLY COLLECTION ACCUMULATION</Text>
        <View style={styles.barGraph}>
          {[
            { label: 'Week 1', kg: 890 },
            { label: 'Week 2', kg: 1040 },
            { label: 'Week 3', kg: 980 },
            { label: 'Week 4', kg: 1120 },
          ].map((w, idx) => (
            <View key={idx} style={styles.graphCol}>
              <View style={[styles.graphBar, { height: (w.kg / 1200) * 110 }]} />
              <Text style={styles.colVal}>{w.kg}kg</Text>
              <Text style={styles.colLabel}>{w.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>WARD DISTRIBUTION (KG)</Text>
        {[
          { ward: 'ICU Ward A', kg: 420, pct: 38 },
          { ward: 'Emergency Trauma', kg: 380, pct: 34 },
          { ward: 'Operation Theatres', kg: 210, pct: 19 },
          { ward: 'General Ward Block B', kg: 110, pct: 9 },
        ].map((w, i) => (
          <View key={i} style={styles.statRow}>
            <Text style={styles.wardName}>{w.ward}</Text>
            <Text style={styles.wardVal}>{w.kg} kg ({w.pct}%)</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  content: { padding: 16, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  headerTitle: { color: '#F8FAFC', fontSize: 20, fontWeight: '800' },
  headerSubtitle: { color: '#94A3B8', fontSize: 12 },
  card: { backgroundColor: '#1E293B', borderRadius: 14, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: '#334155' },
  cardTitle: { color: '#94A3B8', fontSize: 11, fontWeight: '800', marginBottom: 14 },
  barGraph: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', height: 140, paddingTop: 10 },
  graphCol: { alignItems: 'center' },
  graphBar: { width: 32, backgroundColor: '#3B82F6', borderRadius: 6 },
  colVal: { color: '#F8FAFC', fontSize: 10, fontWeight: '700', marginTop: 4 },
  colLabel: { color: '#64748B', fontSize: 10, marginTop: 2 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#334155' },
  wardName: { color: '#E2E8F0', fontSize: 13, fontWeight: '600' },
  wardVal: { color: '#60A5FA', fontSize: 13, fontWeight: '700' },
});

