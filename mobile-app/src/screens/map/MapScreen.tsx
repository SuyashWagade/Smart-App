import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {
  Navigation,
  Battery,
  Gauge,
  MapPin,
  Compass,
  Play,
  Pause,
  RotateCcw,
  Radio,
  Layers,
  Key,
} from 'lucide-react-native';
import { DemoBadge } from '../../components/common/DemoBadge';
import { INITIAL_VEHICLES } from '../../services/mockData';

const screenWidth = Dimensions.get('window').width;

export const MapScreen = () => {
  const [vehicles] = useState(INITIAL_VEHICLES);
  const [selectedVehicle, setSelectedVehicle] = useState(vehicles[0]);
  const [activeLayer, setActiveLayer] = useState<'HOSPITAL_CAD' | 'SATELLITE_GPS'>('HOSPITAL_CAD');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Fleet Telemetry & Map</Text>
          <Text style={styles.headerSubtitle}>NEO-6M RTK Satellite & Hospital CAD Floorplan</Text>
        </View>
        <DemoBadge isDemo />
      </View>

      {/* Layer selector bar */}
      <View style={styles.layerBar}>
        <TouchableOpacity
          style={[styles.layerBtn, activeLayer === 'HOSPITAL_CAD' && styles.layerBtnActive]}
          onPress={() => setActiveLayer('HOSPITAL_CAD')}
        >
          <Layers size={14} color={activeLayer === 'HOSPITAL_CAD' ? '#FFFFFF' : '#94A3B8'} />
          <Text style={[styles.layerText, activeLayer === 'HOSPITAL_CAD' && styles.layerTextActive]}>
            Hospital Floor CAD (Level 2)
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.layerBtn, activeLayer === 'SATELLITE_GPS' && styles.layerBtnActive]}
          onPress={() => setActiveLayer('SATELLITE_GPS')}
        >
          <Compass size={14} color={activeLayer === 'SATELLITE_GPS' ? '#FFFFFF' : '#94A3B8'} />
          <Text style={[styles.layerText, activeLayer === 'SATELLITE_GPS' && styles.layerTextActive]}>
            OpenStreetMap (GPS)
          </Text>
        </TouchableOpacity>
      </View>

      {/* Interactive Map Visualizer */}
      <View style={styles.mapCanvasCard}>
        <View style={styles.mapGrid}>
          {/* Hospital Wards Representation */}
          <View style={[styles.wardZone, { top: 18, left: 18, width: 135, height: 85 }]}>
            <Text style={styles.zoneText}>ICU COMPLEX A</Text>
            <Text style={styles.zoneSub}>Bed 01-12 • Yellow Risk</Text>
          </View>
          <View style={[styles.wardZone, { top: 18, right: 18, width: 140, height: 85 }]}>
            <Text style={styles.zoneText}>EMERGENCY TRAUMA</Text>
            <Text style={styles.zoneSub}>Triage & Red Bins</Text>
          </View>
          <View style={[styles.wardZone, { bottom: 18, left: 18, width: 135, height: 85 }]}>
            <Text style={styles.zoneText}>OPERATION THEATRE</Text>
            <Text style={styles.zoneSub}>OT 1-4 • Sharps Vault</Text>
          </View>
          <View style={[styles.wardZone, { bottom: 18, right: 18, width: 140, height: 85 }]}>
            <Text style={styles.zoneText}>CENTRAL DISPOSAL</Text>
            <Text style={styles.zoneSub}>Incineration & Transfer</Text>
          </View>

          {/* Hallway Corridors & Guidance Lines */}
          <View style={styles.routePathH} />
          <View style={styles.routePathV} />

          {/* Vehicle Markers */}
          {vehicles.map((v) => {
            const isSelected = selectedVehicle.id === v.id;
            const top = v.id === 'ROBOT-MED-01' ? 80 : 165;
            const left = v.id === 'ROBOT-MED-01' ? 140 : 210;
            return (
              <TouchableOpacity
                key={v.id}
                style={[
                  styles.robotMarker,
                  { top, left },
                  isSelected && styles.markerActive,
                ]}
                onPress={() => setSelectedVehicle(v)}
              >
                <Navigation
                  size={14}
                  color="#FFFFFF"
                  style={{ transform: [{ rotate: `${v.location?.heading ?? 0}deg` }] }}
                />
                <View style={styles.markerBadge}>
                  <Text style={styles.markerBadgeText}>{v.id.replace('ROBOT-MED-', 'AGV-')}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Map HUD Overlay */}
        <View style={styles.hudOverlay}>
          <View style={styles.hudPill}>
            <Radio size={12} color="#10B981" />
            <Text style={styles.hudPillText}>RTK GPS Fix (8 Sats)</Text>
          </View>
          <View style={styles.hudPill}>
            <Text style={styles.hudPillText}>18.5204° N, 73.8567° E</Text>
          </View>
        </View>
      </View>

      {/* OpenMaps Key Notification */}
      <View style={styles.keyNotice}>
        <Key size={14} color="#60A5FA" style={{ marginRight: 8 }} />
        <Text style={styles.keyNoticeText}>
          OpenStreetMap API Key integration ready. Add your key in Settings for live tile downloads.
        </Text>
      </View>

      {/* Selected Vehicle Telemetry Card */}
      <View style={styles.telemetryCard}>
        <View style={styles.cardHeader}>
          <View style={styles.titleWithIcon}>
            <Navigation size={18} color="#3B82F6" />
            <View style={{ marginLeft: 8 }}>
              <Text style={styles.cardTitle}>{selectedVehicle.name}</Text>
              <Text style={styles.cardSubtitle}>
                ID: {selectedVehicle.id} • Mode: {selectedVehicle.mode}
              </Text>
            </View>
          </View>
          <View style={styles.onlineBadge}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>ONLINE</Text>
          </View>
        </View>

        <View style={styles.telemetryGrid}>
          <View style={styles.telemetryItem}>
            <Battery size={16} color="#10B981" />
            <Text style={styles.telemetryLabel}>BATTERY</Text>
            <Text style={styles.telemetryValue}>{selectedVehicle.batteryPercent}%</Text>
          </View>

          <View style={styles.telemetryItem}>
            <Gauge size={16} color="#3B82F6" />
            <Text style={styles.telemetryLabel}>SPEED</Text>
            <Text style={styles.telemetryValue}>{selectedVehicle.location?.speed ?? 0} km/h</Text>
          </View>

          <View style={styles.telemetryItem}>
            <Compass size={16} color="#F59E0B" />
            <Text style={styles.telemetryLabel}>HEADING</Text>
            <Text style={styles.telemetryValue}>{selectedVehicle.location?.heading ?? 0}° N</Text>
          </View>

          <View style={styles.telemetryItem}>
            <MapPin size={16} color="#8B5CF6" />
            <Text style={styles.telemetryLabel}>ZONE</Text>
            <Text style={styles.telemetryValue}>Floor 2 Bay</Text>
          </View>
        </View>

        {/* Quick Route Commands */}
        <View style={styles.controlsRow}>
          <TouchableOpacity style={styles.controlBtn}>
            <Play size={14} color="#FFFFFF" />
            <Text style={styles.controlBtnText}>Resume Route</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.controlBtn, styles.pauseBtn]}>
            <Pause size={14} color="#FFFFFF" />
            <Text style={styles.controlBtnText}>Halt Vehicle</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.controlBtn, styles.dockBtn]}>
            <RotateCcw size={14} color="#FFFFFF" />
            <Text style={styles.controlBtnText}>Dock</Text>
          </TouchableOpacity>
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
  layerBar: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  layerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E293B',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 6,
  },
  layerBtnActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  layerText: { color: '#94A3B8', fontSize: 11, fontWeight: '700' },
  layerTextActive: { color: '#FFFFFF', fontWeight: '800' },
  mapCanvasCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    height: 270,
    borderWidth: 1,
    borderColor: '#334155',
    overflow: 'hidden',
    marginBottom: 12,
    position: 'relative',
  },
  mapGrid: {
    flex: 1,
    backgroundColor: '#0B1120',
    position: 'relative',
  },
  wardZone: {
    position: 'absolute',
    backgroundColor: '#1E293B',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },
  zoneText: {
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
  },
  zoneSub: {
    color: '#64748B',
    fontSize: 8,
    marginTop: 2,
    textAlign: 'center',
  },
  routePathH: {
    position: 'absolute',
    top: 130,
    left: 20,
    right: 20,
    height: 3,
    backgroundColor: 'rgba(59, 130, 246, 0.4)',
  },
  routePathV: {
    position: 'absolute',
    left: '50%',
    top: 20,
    bottom: 20,
    width: 3,
    backgroundColor: 'rgba(59, 130, 246, 0.4)',
  },
  robotMarker: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#3B82F6',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  markerActive: {
    backgroundColor: '#8B5CF6',
    transform: [{ scale: 1.15 }],
  },
  markerBadge: {
    position: 'absolute',
    top: -18,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  markerBadgeText: {
    color: '#F8FAFC',
    fontSize: 9,
    fontWeight: '800',
  },
  hudOverlay: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  hudPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  hudPillText: {
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: '600',
  },
  keyNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    padding: 10,
    borderRadius: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  keyNoticeText: {
    color: '#94A3B8',
    fontSize: 11,
    flex: 1,
    lineHeight: 16,
  },
  telemetryCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTitle: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '800',
  },
  cardSubtitle: {
    color: '#94A3B8',
    fontSize: 11,
  },
  onlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  onlineText: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '800',
  },
  telemetryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  telemetryItem: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#0F172A',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  telemetryLabel: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 4,
  },
  telemetryValue: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 2,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  controlBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  pauseBtn: {
    backgroundColor: '#F59E0B',
  },
  dockBtn: {
    backgroundColor: '#64748B',
  },
  controlBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
