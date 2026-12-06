import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Navigation,
  MapPin,
  ZoomIn,
  ZoomOut,
  LocateFixed,
  Compass,
  AlertCircle,
  Target,
} from 'lucide-react-native';
import { theme } from '../theme';
import { useRobotStore } from '../store/robotStore';
import { HeaderBar } from '../components/HeaderBar';
import { CollectionPoint } from '../types';

let MapView: any = null;
let Marker: any = null;
let Polyline: any = null;

// Google Maps SDK on Android throws a fatal IllegalStateException when
// com.google.android.geo.API_KEY is absent from AndroidManifest.xml.
// Keep native MapView disabled on Android until an API key is configured.
if (Platform.OS === 'ios') {
  try {
    const maps = require('react-native-maps');
    MapView = maps.default;
    Marker = maps.Marker;
    Polyline = maps.Polyline;
  } catch {
    MapView = null;
  }
}

export const LiveMapScreen: React.FC = () => {
  const { telemetry, collectionPoints, selectDestination, dataMode } = useRobotStore();
  const mapRef = useRef<any>(null);
  const [delta, setDelta] = useState(0.0025);
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);

  const location = telemetry.location;

  const handleZoom = (factor: number) => {
    const nextDelta = Math.max(0.0005, Math.min(0.02, delta * factor));
    setDelta(nextDelta);
    if (mapRef.current && location) {
      mapRef.current.animateToRegion(
        {
          latitude: location.lat,
          longitude: location.lng,
          latitudeDelta: nextDelta,
          longitudeDelta: nextDelta,
        },
        300
      );
    }
  };

  const handleRecenter = () => {
    if (mapRef.current && location) {
      mapRef.current.animateToRegion(
        {
          latitude: location.lat,
          longitude: location.lng,
          latitudeDelta: delta,
          longitudeDelta: delta,
        },
        350
      );
    }
  };

  const handleSelectDestination = async (point: CollectionPoint) => {
    setSelectedPointId(point.id);
    await selectDestination(point);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <HeaderBar
        title="Live Robot Map"
        subtitle={
          location
            ? `${location.indoorZone} • ±${location.accuracyMeters ?? '--'}m accuracy`
            : 'Location Telemetry Unavailable'
        }
      />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* Map Viewport */}
        <View style={styles.mapCard}>
          {!location ? (
            <View style={styles.unavailableBox}>
              <AlertCircle size={36} color={theme.colors.warning} />
              <Text style={styles.unavailableTitle}>Location Unavailable</Text>
              <Text style={styles.unavailableSub}>
                {dataMode === 'LIVE'
                  ? 'Waiting for live GPS / indoor odometry coordinates from the robot controller. No simulated position is displayed in Live mode.'
                  : 'Robot location stream is currently offline.'}
              </Text>
            </View>
          ) : MapView ? (
            <MapView
              ref={mapRef}
              style={styles.map}
              userInterfaceStyle="dark"
              initialRegion={{
                latitude: location.lat,
                longitude: location.lng,
                latitudeDelta: delta,
                longitudeDelta: delta,
              }}
            >
              {telemetry.recentPath.length > 1 && (
                <Polyline
                  coordinates={telemetry.recentPath.map((p) => ({
                    latitude: p.lat,
                    longitude: p.lng,
                  }))}
                  strokeColor={theme.colors.primary}
                  strokeWidth={3}
                />
              )}

              {collectionPoints.map((pt) => (
                <Marker
                  key={pt.id}
                  coordinate={{ latitude: pt.lat, longitude: pt.lng }}
                  title={pt.name}
                  description={`${pt.ward} • ${pt.binSummary}`}
                  pinColor={pt.priority === 'HIGH' ? '#FACC15' : '#3B82F6'}
                />
              ))}

              <Marker
                coordinate={{ latitude: location.lat, longitude: location.lng }}
                title={telemetry.robotId}
                description={`Heading ${location.headingDeg}° • ${location.speedMps} m/s`}
              >
                <View style={styles.robotPin}>
                  <Navigation
                    size={16}
                    color="#0B1220"
                    style={{ transform: [{ rotate: `${location.headingDeg}deg` }] }}
                  />
                </View>
              </Marker>
            </MapView>
          ) : (
            <View style={styles.unavailableBox}>
              <Compass size={34} color={theme.colors.primary} />
              <Text style={styles.unavailableTitle}>Map Preview (Android Native)</Text>
              <Text style={styles.unavailableSub}>
                Position: {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
              </Text>
            </View>
          )}

          {/* Map Controls */}
          {location && (
            <View style={styles.mapControls}>
              <TouchableOpacity
                style={styles.ctrlBtn}
                onPress={() => handleZoom(0.65)}
              >
                <ZoomIn size={18} color={theme.colors.text} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.ctrlBtn}
                onPress={() => handleZoom(1.45)}
              >
                <ZoomOut size={18} color={theme.colors.text} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.ctrlBtn} onPress={handleRecenter}>
                <LocateFixed size={18} color={theme.colors.primary} />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Position & Heading Telemetry Strip */}
        <View style={styles.telemetryStrip}>
          <View style={styles.stripItem}>
            <Text style={styles.stripLabel}>SPEED</Text>
            <Text style={styles.stripVal}>
              {location ? `${location.speedMps.toFixed(2)} m/s` : '--'}
            </Text>
          </View>
          <View style={styles.stripItem}>
            <Text style={styles.stripLabel}>HEADING</Text>
            <Text style={styles.stripVal}>
              {location ? `${location.headingDeg}°` : '--'}
            </Text>
          </View>
          <View style={styles.stripItem}>
            <Text style={styles.stripLabel}>ACCURACY</Text>
            <Text style={styles.stripVal}>
              {location?.accuracyMeters ? `±${location.accuracyMeters}m` : '--'}
            </Text>
          </View>
        </View>

        {/* Select Destination / Collection Points */}
        <Text style={styles.sectionTitle}>Collection Points & Destinations</Text>
        <View style={styles.pointsList}>
          {collectionPoints.map((pt) => {
            const isSelected = selectedPointId === pt.id;
            return (
              <TouchableOpacity
                key={pt.id}
                style={[styles.pointCard, isSelected && styles.pointCardActive]}
                onPress={() => handleSelectDestination(pt)}
                activeOpacity={0.8}
              >
                <View style={styles.pointLeft}>
                  <View
                    style={[
                      styles.pointIcon,
                      pt.priority === 'HIGH' && {
                        backgroundColor: 'rgba(250, 204, 21, 0.16)',
                      },
                    ]}
                  >
                    <MapPin
                      size={16}
                      color={
                        pt.priority === 'HIGH'
                          ? theme.colors.warning
                          : theme.colors.primary
                      }
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.pointName}>{pt.name}</Text>
                    <Text style={styles.pointSub}>
                      {pt.ward} • {pt.binSummary}
                    </Text>
                  </View>
                </View>

                <View style={styles.dispatchBadge}>
                  <Target size={13} color={theme.colors.primary} />
                  <Text style={styles.dispatchText}>
                    {isSelected ? 'Targeted' : 'Select'}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl,
  },
  mapCard: {
    height: 300,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
    position: 'relative',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  robotPin: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.primary,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapControls: {
    position: 'absolute',
    right: 12,
    top: 12,
    gap: 8,
  },
  ctrlBtn: {
    width: 38,
    height: 38,
    borderRadius: theme.radius.md,
    backgroundColor: 'rgba(11, 18, 32, 0.88)',
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unavailableBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.xl,
    gap: 8,
  },
  unavailableTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.cardTitle,
    fontWeight: '700',
  },
  unavailableSub: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.caption,
    textAlign: 'center',
    lineHeight: 18,
  },
  telemetryStrip: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
  },
  stripItem: {
    flex: 1,
    alignItems: 'center',
  },
  stripLabel: {
    color: theme.colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  stripVal: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: '800',
    marginTop: 2,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: '700',
    marginTop: 4,
  },
  pointsList: {
    gap: theme.spacing.sm,
  },
  pointCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
  },
  pointCardActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.elevated,
  },
  pointLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  pointIcon: {
    width: 34,
    height: 34,
    borderRadius: theme.radius.sm,
    backgroundColor: 'rgba(34, 211, 238, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointName: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  pointSub: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  dispatchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: theme.colors.elevated,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  dispatchText: {
    color: theme.colors.primary,
    fontSize: 11,
    fontWeight: '700',
  },
});

