import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import {
  Camera,
  Scan,
  Wifi,
  WifiOff,
  ShieldCheck,
} from 'lucide-react-native';
import { theme } from '../theme';
import { useRobotStore } from '../store/robotStore';
import { HeaderBar } from '../components/HeaderBar';
import { DetectionCard } from '../components/DetectionCard';
import { WASTE_CATEGORIES, WASTE_CATEGORY_LIST } from '../constants/wasteCategories';

export const AIScannerScreen: React.FC = () => {
  const [permission, requestPermission] = useCameraPermissions();
  const [isScanning, setIsScanning] = useState(false);

  const {
    detections,
    cameraConnected,
    cameraStreamUrl,
    dataMode,
    simulateDemoScan,
    approveDetection,
    overrideDetection,
  } = useRobotStore();

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  const latest = detections[0];
  const latestCfg = latest ? WASTE_CATEGORIES[latest.finalCategory] : null;

  const handleDemoCapture = async (category?: any) => {
    setIsScanning(true);
    await simulateDemoScan(category);
    setIsScanning(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <HeaderBar
        title="AI Waste Scanner"
        subtitle="ESP32-CAM Vision & Rule Validation"
      />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* Camera Stream Card */}
        <View style={styles.cameraCard}>
          <View style={styles.streamHeader}>
            <View style={styles.connRow}>
              {cameraConnected ? (
                <Wifi size={14} color={theme.colors.success} />
              ) : (
                <WifiOff size={14} color={theme.colors.danger} />
              )}
              <Text
                style={[
                  styles.connText,
                  {
                    color: cameraConnected
                      ? theme.colors.success
                      : theme.colors.danger,
                  },
                ]}
              >
                {cameraConnected
                  ? dataMode === 'DEMO'
                    ? 'Mobile Camera Preview (Demo Stream)'
                    : `ESP32-CAM Connected (${cameraStreamUrl})`
                  : 'ESP32-CAM Disconnected'}
              </Text>
            </View>
          </View>

          <View style={styles.viewport}>
            {permission?.granted ? (
              <CameraView style={StyleSheet.absoluteFillObject} facing="back" />
            ) : (
              <View style={styles.noPermBox}>
                <Camera size={32} color={theme.colors.textMuted} />
                <Text style={styles.noPermText}>Camera permission required</Text>
                <TouchableOpacity
                  style={styles.permBtn}
                  onPress={requestPermission}
                >
                  <Text style={styles.permBtnText}>Enable Camera</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Bounding Box Overlay from Latest Detection */}
            {latest && latestCfg && (
              <View
                style={[
                  styles.boundingBox,
                  {
                    borderColor: latestCfg.color,
                    left: `${latest.boundingBox.xPct}%`,
                    top: `${latest.boundingBox.yPct}%`,
                    width: `${latest.boundingBox.widthPct}%`,
                    height: `${latest.boundingBox.heightPct}%`,
                  },
                ]}
              >
                <View
                  style={[styles.boxLabel, { backgroundColor: latestCfg.color }]}
                >
                  <Text
                    style={[styles.boxLabelText, { color: latestCfg.textOnColor }]}
                  >
                    {latestCfg.shortLabel.toUpperCase()} {Math.round(latest.confidence * 100)}%
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Safety Rule Disclaimer */}
          <View style={styles.safetyNotice}>
            <ShieldCheck size={15} color={theme.colors.primary} />
            <Text style={styles.safetyText}>
              AI detections are advisory suggestions until validated by robot safety rules or operator confirmation.
            </Text>
          </View>

          {/* Demo Trigger Controls */}
          {dataMode === 'DEMO' && (
            <View style={styles.demoControls}>
              <TouchableOpacity
                style={styles.scanBtn}
                onPress={() => handleDemoCapture()}
                disabled={isScanning}
              >
                <Scan size={16} color="#0B1220" />
                <Text style={styles.scanBtnText}>
                  {isScanning ? 'Running Edge-AI Inference...' : 'Simulate AI Detection'}
                </Text>
              </TouchableOpacity>

              <View style={styles.presetRow}>
                {WASTE_CATEGORY_LIST.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.presetChip, { borderColor: cat.borderColor }]}
                    onPress={() => handleDemoCapture(cat.id)}
                  >
                    <View style={[styles.dot, { backgroundColor: cat.color }]} />
                    <Text style={styles.presetText}>{cat.shortLabel}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </View>

        {/* Detection History */}
        <Text style={styles.sectionTitle}>Detection Queue & History</Text>
        <View style={styles.list}>
          {detections.map((det) => (
            <DetectionCard
              key={det.id}
              detection={det}
              onApprove={approveDetection}
              onOverride={overrideDetection}
            />
          ))}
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
  cameraCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  streamHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  connRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  connText: {
    fontSize: 12,
    fontWeight: '700',
  },
  viewport: {
    height: 230,
    backgroundColor: '#050912',
    borderRadius: theme.radius.md,
    overflow: 'hidden',
    position: 'relative',
  },
  noPermBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  noPermText: {
    color: theme.colors.textSecondary,
    fontSize: 12,
  },
  permBtn: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: theme.radius.sm,
  },
  permBtnText: {
    color: '#0B1220',
    fontSize: 12,
    fontWeight: '800',
  },
  boundingBox: {
    position: 'absolute',
    borderWidth: 2,
    borderRadius: 8,
  },
  boxLabel: {
    position: 'absolute',
    top: -20,
    left: -2,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  boxLabelText: {
    fontSize: 10,
    fontWeight: '900',
  },
  safetyNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.elevated,
    padding: theme.spacing.sm + 2,
    borderRadius: theme.radius.sm,
    gap: 8,
  },
  safetyText: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    flex: 1,
    lineHeight: 16,
  },
  demoControls: {
    gap: theme.spacing.sm,
  },
  scanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    gap: 8,
  },
  scanBtnText: {
    color: '#0B1220',
    fontSize: 14,
    fontWeight: '800',
  },
  presetRow: {
    flexDirection: 'row',
    gap: 6,
  },
  presetChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.elevated,
    paddingVertical: 8,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    gap: 5,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  presetText: {
    color: theme.colors.text,
    fontSize: 11,
    fontWeight: '700',
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: '700',
    marginTop: 4,
  },
  list: {
    gap: theme.spacing.md,
  },
});

