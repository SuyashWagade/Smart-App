import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Trash2, Scale, Clock, AlertTriangle } from 'lucide-react-native';
import { Bin } from '../../types';
import { BIN_COLORS } from '../../constants/binColors';
import { FillGauge } from './FillGauge';

interface BinTileProps {
  bin: Bin;
  onPress?: () => void;
}

export const BinTile: React.FC<BinTileProps> = ({ bin, onPress }) => {
  const binInfo = BIN_COLORS[bin.category] || {
    hex: '#94A3B8',
    label: bin.category,
    border: '#64748B',
  };

  const isFull = bin.fillPercent >= 80;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        styles.card,
        isFull && styles.cardWarning,
        { borderTopColor: binInfo.hex },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.titleGroup}>
          <View style={[styles.colorBadge, { backgroundColor: binInfo.hex }]}>
            <Trash2 size={14} color="#0F172A" />
          </View>
          <View>
            <Text style={styles.binId}>{bin.id}</Text>
            <Text style={styles.categoryName}>{binInfo.label}</Text>
          </View>
        </View>

        {isFull ? (
          <View style={styles.alertPill}>
            <AlertTriangle size={12} color="#EF4444" />
            <Text style={styles.alertText}>FULL</Text>
          </View>
        ) : (
          <View style={styles.okPill}>
            <Text style={styles.okText}>OK</Text>
          </View>
        )}
      </View>

      <Text style={styles.ward}>{bin.wardName}</Text>
      <Text style={styles.location}>{bin.location}</Text>

      <View style={styles.gaugeSection}>
        <Text style={styles.sectionLabel}>Fill Capacity</Text>
        <FillGauge percent={bin.fillPercent} height={10} />
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Scale size={13} color="#94A3B8" />
          <Text style={styles.statText}>{bin.weightKg.toFixed(1)} kg</Text>
        </View>
        <View style={styles.statItem}>
          <Clock size={13} color="#94A3B8" />
          <Text style={styles.statText}>
            {bin.lastEmptied ? new Date(bin.lastEmptied).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Pending'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
    borderTopWidth: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 2,
  },
  cardWarning: {
    borderColor: 'rgba(239, 68, 68, 0.4)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  binId: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '800',
  },
  categoryName: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
  },
  ward: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  location: {
    color: '#64748B',
    fontSize: 11,
    marginBottom: 6,
  },
  alertPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
  },
  alertText: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: '800',
    marginLeft: 4,
  },
  okPill: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  okText: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: '700',
  },
  gaugeSection: {
    marginVertical: 4,
  },
  sectionLabel: {
    color: '#64748B',
    fontSize: 10,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 8,
    marginTop: 4,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 5,
  },
});

