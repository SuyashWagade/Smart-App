import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions,
} from 'react-native';
import {
  Camera as CameraIcon,
  Image as ImageIcon,
  Scan,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  ShieldCheck,
  Flame,
  ChevronRight,
  Info,
  Sparkles,
} from 'lucide-react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { BIN_COLORS } from '../../constants/binColors';
import { BinCategory } from '../../types';
import { classifyCapturedImage, WasteDetectionResult, CPCB_CATEGORIES_CATALOG } from '../../services/aiScanner';
import { DemoBadge } from '../../components/common/DemoBadge';

const screenWidth = Dimensions.get('window').width;

export const AISegregationScreen = () => {
  const [permission, requestPermission] = useCameraPermissions();
  const [isScanning, setIsScanning] = useState(false);
  const [currentResult, setCurrentResult] = useState<WasteDetectionResult>(CPCB_CATEGORIES_CATALOG[0]);
  const [scanHistory, setScanHistory] = useState<WasteDetectionResult[]>([
    CPCB_CATEGORIES_CATALOG[1],
    CPCB_CATEGORIES_CATALOG[2],
    CPCB_CATEGORIES_CATALOG[3],
  ]);
  const [statusMessage, setStatusMessage] = useState<string>('Ready to scan medical waste item');

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  const handleScan = async (categoryPreset?: BinCategory) => {
    setIsScanning(true);
    setStatusMessage('Capturing & analyzing waste via Mobile Edge AI...');
    try {
      const res = await classifyCapturedImage(undefined, categoryPreset);
      setCurrentResult(res);
      setScanHistory((prev) => [res, ...prev.slice(0, 9)]);
      setStatusMessage(
        res.requiresReview
          ? '⚠️ Low Confidence / Hazardous Waste: Manual Review Required'
          : `✅ Classified to ${res.category} Bin (${Math.round(res.confidence * 100)}% Confidence)`
      );
    } catch {
      setStatusMessage('Error during classification');
    } finally {
      setIsScanning(false);
    }
  };

  const handleApprove = () => {
    Alert.alert(
      'Gate Command Sent to ESP32',
      `Actuating servo chute to ${currentResult.chuteAngleDegrees}° for ${currentResult.category} Bin. Door opening for 5 seconds.`,
      [{ text: 'OK' }]
    );
  };

  const handleOverride = (newCat: BinCategory) => {
    const updated: WasteDetectionResult = {
      ...currentResult,
      category: newCat,
      requiresReview: false,
      suggestedAction: `Manually Overridden by Staff to ${newCat} Bin.`,
    };
    setCurrentResult(updated);
    Alert.alert(
      'Manual Override Applied',
      `Item reassigned to ${newCat} Bin. ESP32 gate command updated.`,
      [{ text: 'OK' }]
    );
  };

  const categoryColor = BIN_COLORS[currentResult.category]?.hex ?? '#3B82F6';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header bar */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>AI Vision Segregator</Text>
          <Text style={styles.headerSubtitle}>Real-time Point-of-Care CPCB Classifier</Text>
        </View>
        <DemoBadge isDemo />
      </View>

      {/* Live Camera Viewfinder Card */}
      <View style={styles.viewfinderCard}>
        <View style={styles.cameraBox}>
          {permission?.granted ? (
            <CameraView style={StyleSheet.absoluteFillObject} facing="back" />
          ) : (
            <View style={styles.placeholderCamera}>
              <CameraIcon size={36} color="#64748B" />
              <Text style={styles.placeholderText}>Camera permission pending</Text>
              <TouchableOpacity style={styles.grantBtn} onPress={requestPermission}>
                <Text style={styles.grantBtnText}>Grant Camera Access</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Bounding box animation / overlay */}
          <View style={[styles.reticle, { borderColor: categoryColor }]}>
            <View style={[styles.reticleTag, { backgroundColor: categoryColor }]}>
              <Text style={styles.reticleTagText}>
                {isScanning ? 'CLASSIFYING...' : currentResult.itemName.slice(0, 26)}
              </Text>
            </View>
            <View style={styles.scanLine} />
          </View>

          <View style={styles.cameraHud}>
            <View style={styles.hudBadge}>
              <Scan size={12} color="#10B981" />
              <Text style={styles.hudText}>YOLOv8n Mobile • 30 FPS</Text>
            </View>
            <View style={styles.hudBadge}>
              <Text style={styles.hudText}>12ms Latency</Text>
            </View>
          </View>
        </View>

        {/* Scan Action Controls */}
        <View style={styles.cameraControls}>
          <TouchableOpacity
            style={[styles.scanBtn, isScanning && styles.btnDisabled]}
            onPress={() => handleScan()}
            disabled={isScanning}
          >
            <CameraIcon size={18} color="#FFFFFF" />
            <Text style={styles.scanBtnText}>
              {isScanning ? 'Analyzing Object...' : 'Live Camera Scan'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.galleryBtn}
            onPress={() => handleScan()}
            disabled={isScanning}
          >
            <ImageIcon size={18} color="#60A5FA" />
          </TouchableOpacity>
        </View>

        <Text style={styles.statusBanner}>{statusMessage}</Text>
      </View>

      {/* Quick Waste Classification Presets (Yellow, Red, White, Blue) */}
      <View style={styles.testSection}>
        <Text style={styles.sectionTitle}>QUICK CLASSIFIER TEST (CPCB CATEGORIES)</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sampleScroll}>
          <TouchableOpacity
            style={[styles.sampleCard, { borderColor: BIN_COLORS.YELLOW.hex }]}
            onPress={() => handleScan('YELLOW')}
          >
            <View style={[styles.sampleDot, { backgroundColor: BIN_COLORS.YELLOW.hex }]} />
            <Text style={styles.sampleName}>Bloody Cotton / Gauze</Text>
            <Text style={styles.sampleCat}>YELLOW (Infectious)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.sampleCard, { borderColor: BIN_COLORS.RED.hex }]}
            onPress={() => handleScan('RED')}
          >
            <View style={[styles.sampleDot, { backgroundColor: BIN_COLORS.RED.hex }]} />
            <Text style={styles.sampleName}>Used Gloves & Tubing</Text>
            <Text style={styles.sampleCat}>RED (Pathological)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.sampleCard, { borderColor: '#E2E8F0' }]}
            onPress={() => handleScan('WHITE')}
          >
            <View style={[styles.sampleDot, { backgroundColor: '#E2E8F0' }]} />
            <Text style={styles.sampleName}>Needle & Scalpel</Text>
            <Text style={styles.sampleCat}>WHITE (Sharps)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.sampleCard, { borderColor: BIN_COLORS.BLUE.hex }]}
            onPress={() => handleScan('BLUE')}
          >
            <View style={[styles.sampleDot, { backgroundColor: BIN_COLORS.BLUE.hex }]} />
            <Text style={styles.sampleName}>Glass Ampoules / Vials</Text>
            <Text style={styles.sampleCat}>BLUE (Pharma)</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* AI Classification Result Card */}
      <View style={[styles.resultCard, { borderLeftColor: categoryColor }]}>
        <View style={styles.resultHeader}>
          <View style={styles.tagGroup}>
            <View style={[styles.categoryBadge, { backgroundColor: categoryColor }]}>
              <Text style={styles.categoryBadgeText}>{currentResult.category} BIN</Text>
            </View>
            <View style={styles.confidencePill}>
              <Text style={styles.confidenceText}>
                {Math.round(currentResult.confidence * 100)}% Conf
              </Text>
            </View>
          </View>

          {currentResult.requiresReview ? (
            <View style={styles.warningPill}>
              <AlertTriangle size={12} color="#EF4444" />
              <Text style={styles.warningText}>NEEDS REVIEW</Text>
            </View>
          ) : (
            <View style={styles.verifiedPill}>
              <CheckCircle2 size={12} color="#10B981" />
              <Text style={styles.verifiedText}>AI VERIFIED</Text>
            </View>
          )}
        </View>

        <Text style={styles.detectedItemName}>{currentResult.itemName}</Text>
        <Text style={styles.cpcbRuleText}>{currentResult.cpcbRule}</Text>

        {/* Confidence Meter Bar */}
        <View style={styles.meterContainer}>
          <View style={styles.meterLabels}>
            <Text style={styles.meterTitle}>CONFIDENCE SCORE</Text>
            <Text style={styles.meterValue}>{Math.round(currentResult.confidence * 100)}%</Text>
          </View>
          <View style={styles.meterTrack}>
            <View
              style={[
                styles.meterFill,
                {
                  width: `${currentResult.confidence * 100}%`,
                  backgroundColor: currentResult.confidence > 0.8 ? '#10B981' : '#F59E0B',
                },
              ]}
            />
          </View>
        </View>

        {/* Handling & Disposal Guideline */}
        <View style={styles.infoBox}>
          <Info size={14} color="#F59E0B" style={styles.infoIcon} />
          <View style={{ flex: 1 }}>
            <Text style={styles.infoTitle}>Disposal Guideline</Text>
            <Text style={styles.infoContent}>{currentResult.recommendedTreatment}</Text>
          </View>
        </View>

        {/* Chute Action & Confirmation */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.approveBtn, { backgroundColor: categoryColor }]}
            onPress={handleApprove}
          >
            <ShieldCheck size={18} color="#0F172A" />
            <Text style={styles.approveBtnText}>
              OPEN {currentResult.category} BIN ({currentResult.chuteAngleDegrees}°)
            </Text>
          </TouchableOpacity>
        </View>

        {/* Manual Category Override */}
        <View style={styles.overrideSection}>
          <Text style={styles.overrideLabel}>Staff Manual Chute Override:</Text>
          <View style={styles.overrideRow}>
            {(['YELLOW', 'RED', 'WHITE', 'BLUE'] as const).map((cat) => {
              const col = cat === 'WHITE' ? '#E2E8F0' : BIN_COLORS[cat]?.hex ?? '#3B82F6';
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.overrideChip, { borderColor: col }]}
                  onPress={() => handleOverride(cat)}
                >
                  <View style={[styles.chipDot, { backgroundColor: col }]} />
                  <Text style={styles.chipText}>{cat}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>

      {/* History List */}
      <View style={styles.historySection}>
        <Text style={styles.sectionTitle}>RECENT CAMERA CLASSIFICATIONS</Text>
        {scanHistory.map((item, idx) => {
          const col = item.category === 'WHITE' ? '#E2E8F0' : BIN_COLORS[item.category]?.hex ?? '#3B82F6';
          return (
            <View key={idx} style={styles.historyRow}>
              <View style={[styles.historyDot, { backgroundColor: col }]} />
              <View style={styles.historyInfo}>
                <Text style={styles.historyTitle}>{item.itemName}</Text>
                <Text style={styles.historyMeta}>
                  {item.category} Bin • {Math.round(item.confidence * 100)}% Conf
                </Text>
              </View>
              <ChevronRight size={14} color="#64748B" />
            </View>
          );
        })}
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
  viewfinderCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 16,
  },
  cameraBox: {
    height: 220,
    backgroundColor: '#0B1120',
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderCamera: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  placeholderText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  grantBtn: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginTop: 4,
  },
  grantBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  reticle: {
    position: 'absolute',
    width: 170,
    height: 140,
    borderWidth: 2,
    borderRadius: 12,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  reticleTag: {
    position: 'absolute',
    top: -12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  reticleTagText: {
    color: '#0F172A',
    fontSize: 9,
    fontWeight: '900',
  },
  scanLine: {
    width: '90%',
    height: 2,
    backgroundColor: '#60A5FA',
    marginTop: 65,
    opacity: 0.8,
  },
  cameraHud: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  hudBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  hudText: {
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: '600',
  },
  cameraControls: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  scanBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  scanBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  btnDisabled: { opacity: 0.6 },
  galleryBtn: {
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  statusBanner: {
    color: '#94A3B8',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 10,
    fontStyle: 'italic',
  },
  testSection: { marginBottom: 16 },
  sectionTitle: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  sampleScroll: { flexDirection: 'row' },
  sampleCard: {
    width: 150,
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 10,
    marginRight: 8,
    borderWidth: 1,
  },
  sampleDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 6,
  },
  sampleName: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '700',
    height: 28,
  },
  sampleCat: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '800',
    marginTop: 4,
  },
  resultCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
    borderLeftWidth: 5,
    marginBottom: 16,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  tagGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryBadgeText: {
    color: '#0F172A',
    fontSize: 12,
    fontWeight: '900',
  },
  confidencePill: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  confidenceText: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '700',
  },
  warningPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  warningText: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: '800',
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  verifiedText: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: '800',
  },
  detectedItemName: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 2,
  },
  cpcbRuleText: {
    color: '#94A3B8',
    fontSize: 11,
    marginBottom: 10,
  },
  meterContainer: { marginBottom: 12 },
  meterLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  meterTitle: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '700',
  },
  meterValue: {
    color: '#F8FAFC',
    fontSize: 10,
    fontWeight: '700',
  },
  meterTrack: {
    height: 6,
    backgroundColor: '#0F172A',
    borderRadius: 3,
    overflow: 'hidden',
  },
  meterFill: { height: 6, borderRadius: 3 },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#0F172A',
    padding: 10,
    borderRadius: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  infoIcon: { marginRight: 8, marginTop: 2 },
  infoTitle: {
    color: '#F59E0B',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  infoContent: {
    color: '#CBD5E1',
    fontSize: 11,
    marginTop: 1,
  },
  actionRow: { marginBottom: 12 },
  approveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  approveBtnText: {
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '900',
  },
  overrideSection: {
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 10,
  },
  overrideLabel: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 6,
  },
  overrideRow: { flexDirection: 'row', gap: 6 },
  overrideChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F172A',
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    gap: 4,
  },
  chipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  chipText: {
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: '700',
  },
  historySection: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  historyDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  historyInfo: { flex: 1 },
  historyTitle: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '700',
  },
  historyMeta: {
    color: '#94A3B8',
    fontSize: 10,
    marginTop: 1,
  },
});
