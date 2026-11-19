import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import {
  Camera,
  Image as ImageIcon,
  Scan,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  ShieldCheck,
  Flame,
  ChevronRight,
  Info,
} from 'lucide-react-native';
import { BIN_COLORS } from '../../constants/binColors';
import { BinCategory } from '../../types';
import { classifyCapturedImage, WasteDetectionResult, CPCB_CATEGORIES_CATALOG } from '../../services/aiScanner';
import { DemoBadge } from '../../components/common/DemoBadge';

export const AISegregationScreen = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [currentResult, setCurrentResult] = useState<WasteDetectionResult>(CPCB_CATEGORIES_CATALOG[0]);
  const [scanHistory, setScanHistory] = useState<WasteDetectionResult[]>([
    CPCB_CATEGORIES_CATALOG[1],
    CPCB_CATEGORIES_CATALOG[2],
    CPCB_CATEGORIES_CATALOG[3],
  ]);
  const [statusMessage, setStatusMessage] = useState<string>('Ready to scan medical waste item');

  const handleScan = async (categoryPreset?: BinCategory) => {
    setIsScanning(true);
    setStatusMessage('Analyzing item via Edge-AI YOLO Vision model...');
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
      'Command Sent to ESP32',
      `Actuating servo chute to ${currentResult.chuteAngleDegrees}° for ${currentResult.category} Bin. Door opening for 5 seconds.`,
      [{ text: 'OK' }]
    );
  };

  const handleOverride = (newCat: BinCategory) => {
    const updated = {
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
          <Text style={styles.headerTitle}>AI Bio-Segregation</Text>
          <Text style={styles.headerSubtitle}>Real-Time YOLOv8n Medical Waste Classifier</Text>
        </View>
        <DemoBadge isDemo />
      </View>

      {/* Camera Viewfinder Mock / Live View */}
      <View style={styles.viewfinderCard}>
        <View style={styles.cameraBox}>
          {/* Bounding box animation / overlay */}
          <View style={[styles.reticle, { borderColor: categoryColor }]}>
            <View style={styles.reticleTag}>
              <Text style={styles.reticleTagText}>
                {isScanning ? 'CLASSIFYING...' : currentResult.itemName.slice(0, 24)}
              </Text>
            </View>
            <View style={styles.scanLine} />
          </View>

          <View style={styles.cameraHud}>
            <View style={styles.hudBadge}>
              <Scan size={12} color="#10B981" />
              <Text style={styles.hudText}>YOLOv8n ONNX 640x640</Text>
            </View>
            <View style={styles.hudBadge}>
              <Text style={styles.hudText}>30 FPS • 12ms Inference</Text>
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
            <Camera size={18} color="#FFFFFF" />
            <Text style={styles.scanBtnText}>
              {isScanning ? 'Scanning...' : 'Live Camera Capture'}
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

      {/* Model Detection Results */}
      <View style={[styles.resultCard, { borderLeftColor: categoryColor }]}>
        <View style={styles.resultHeader}>
          <View style={styles.tagGroup}>
            <View style={[styles.categoryBadge, { backgroundColor: categoryColor }]}>
              <Text style={styles.categoryBadgeText}>{currentResult.category} BIN</Text>
            </View>
            <View style={styles.confidencePill}>
              <Text style={styles.confidenceText}>
                {Math.round(currentResult.confidence * 100)}% Match
              </Text>
            </View>
          </View>

          {currentResult.requiresReview ? (
            <View style={styles.warningPill}>
              <AlertTriangle size={14} color="#EF4444" />
              <Text style={styles.warningText}>Review</Text>
            </View>
          ) : (
            <View style={styles.verifiedPill}>
              <ShieldCheck size={14} color="#10B981" />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          )}
        </View>

        <Text style={styles.detectedItemName}>{currentResult.itemName}</Text>
        <Text style={styles.cpcbRuleText}>{currentResult.cpcbRule}</Text>

        {/* Confidence Meter */}
        <View style={styles.meterContainer}>
          <View style={styles.meterLabels}>
            <Text style={styles.meterTitle}>Detection Confidence</Text>
            <Text style={styles.meterValue}>{(currentResult.confidence * 100).toFixed(1)}%</Text>
          </View>
          <View style={styles.meterTrack}>
            <View
              style={[
                styles.meterFill,
                {
                  width: `${currentResult.confidence * 100}%`,
                  backgroundColor:
                    currentResult.confidence > 0.8
                      ? '#10B981'
                      : currentResult.confidence > 0.6
                      ? '#F59E0B'
                      : '#EF4444',
                },
              ]}
            />
          </View>
        </View>

        {/* CPCB Treatment Guidance */}
        <View style={styles.infoBox}>
          <Flame size={14} color="#F59E0B" style={styles.infoIcon} />
          <View style={{ flex: 1 }}>
            <Text style={styles.infoTitle}>Mandated Treatment</Text>
            <Text style={styles.infoContent}>{currentResult.recommendedTreatment}</Text>
          </View>
        </View>

        {/* Action Buttons: Approve / Manual Override */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.approveBtn, { backgroundColor: categoryColor }]}
            onPress={handleApprove}
          >
            <CheckCircle2 size={18} color="#0F172A" />
            <Text style={styles.approveBtnText}>
              Open {currentResult.category} Chute ({currentResult.chuteAngleDegrees}°)
            </Text>
          </TouchableOpacity>
        </View>

        {/* Quick Manual Override Categories */}
        <View style={styles.overrideSection}>
          <Text style={styles.overrideLabel}>Manual Category Override:</Text>
          <View style={styles.overrideRow}>
            {(['YELLOW', 'RED', 'WHITE', 'BLUE'] as BinCategory[]).map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.overrideChip,
                  { borderColor: BIN_COLORS[cat]?.hex ?? '#334155' },
                  currentResult.category === cat && { backgroundColor: `${BIN_COLORS[cat]?.hex}30` },
                ]}
                onPress={() => handleOverride(cat)}
              >
                <View
                  style={[styles.chipDot, { backgroundColor: BIN_COLORS[cat]?.hex ?? '#334155' }]}
                />
                <Text style={styles.chipText}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Quick Test Samples */}
      <View style={styles.testSection}>
        <Text style={styles.sectionTitle}>SIMULATE CPCB SAMPLES</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sampleScroll}>
          {CPCB_CATEGORIES_CATALOG.slice(0, 5).map((sample, idx) => (
            <TouchableOpacity
              key={idx}
              style={styles.sampleCard}
              onPress={() => handleScan(sample.category)}
            >
              <View
                style={[
                  styles.sampleDot,
                  { backgroundColor: BIN_COLORS[sample.category]?.hex ?? '#64748B' },
                ]}
              />
              <Text style={styles.sampleName} numberOfLines={2}>
                {sample.itemName}
              </Text>
              <Text style={styles.sampleCat}>{sample.category} BIN</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Recent Detection History */}
      <View style={styles.historySection}>
        <Text style={styles.sectionTitle}>RECENT SEGREGATIONS</Text>
        {scanHistory.map((item, index) => {
          const color = BIN_COLORS[item.category]?.hex ?? '#64748B';
          return (
            <View key={index} style={styles.historyRow}>
              <View style={[styles.historyDot, { backgroundColor: color }]} />
              <View style={styles.historyInfo}>
                <Text style={styles.historyTitle}>{item.itemName}</Text>
                <Text style={styles.historyMeta}>
                  {item.category} Bin • {Math.round(item.confidence * 100)}% Confidence
                </Text>
              </View>
              <ChevronRight size={16} color="#64748B" />
            </View>
          );
        })}
      </View>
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
  viewfinderCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cameraBox: {
    height: 180,
    backgroundColor: '#0F172A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  reticle: {
    width: 140,
    height: 110,
    borderWidth: 2,
    borderRadius: 10,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(59, 130, 246, 0.05)',
  },
  reticleTag: {
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  reticleTagText: {
    color: '#F8FAFC',
    fontSize: 10,
    fontWeight: '700',
  },
  scanLine: {
    position: 'absolute',
    top: '50%',
    width: '100%',
    height: 2,
    backgroundColor: '#3B82F6',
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
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  hudText: {
    color: '#CBD5E1',
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 4,
  },
  cameraControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 8,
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
    fontSize: 14,
    fontWeight: '800',
  },
  galleryBtn: {
    width: 48,
    height: 44,
    backgroundColor: '#0F172A',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDisabled: {
    opacity: 0.6,
  },
  statusBanner: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 10,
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
    letterSpacing: 0.5,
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
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 2,
  },
  cpcbRuleText: {
    color: '#94A3B8',
    fontSize: 11,
    marginBottom: 12,
  },
  meterContainer: {
    marginBottom: 12,
  },
  meterLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  meterTitle: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
  },
  meterValue: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '700',
  },
  meterTrack: {
    height: 8,
    backgroundColor: '#0F172A',
    borderRadius: 4,
    overflow: 'hidden',
  },
  meterFill: {
    height: 8,
    borderRadius: 4,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#0F172A',
    padding: 10,
    borderRadius: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  infoIcon: {
    marginRight: 8,
    marginTop: 2,
  },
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
  actionRow: {
    marginBottom: 12,
  },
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
    fontSize: 14,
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
  overrideRow: {
    flexDirection: 'row',
    gap: 6,
  },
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
  testSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  sampleScroll: {
    flexDirection: 'row',
  },
  sampleCard: {
    width: 140,
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 10,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#334155',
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
    height: 30,
  },
  sampleCat: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '800',
    marginTop: 4,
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
  historyInfo: {
    flex: 1,
  },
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

