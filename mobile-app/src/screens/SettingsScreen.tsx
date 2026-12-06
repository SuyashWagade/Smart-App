import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Radio, Server, Camera, Cpu } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { theme } from '../theme';
import { useRobotStore } from '../store/robotStore';
import { robotService } from '../services/robotService';

export const SettingsScreen: React.FC = () => {
  const navigation = useNavigation();
  const {
    dataMode,
    setDataMode,
    backendUrl,
    setBackendUrl,
    cameraStreamUrl,
    setCameraStreamUrl,
  } = useRobotStore();

  const [urlInput, setUrlInput] = useState(backendUrl);
  const [camInput, setCamInput] = useState(cameraStreamUrl);

  const handleSave = () => {
    setBackendUrl(urlInput.trim());
    setCameraStreamUrl(camInput.trim());
    robotService.configureBackend(urlInput.trim());
    Alert.alert('Configuration Saved', 'Backend API and ESP32-CAM endpoints updated.');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft size={18} color={theme.colors.text} />
        </TouchableOpacity>
        <View>
          <Text style={styles.title}>Robot & System Settings</Text>
          <Text style={styles.subtitle}>Telemetry Mode, Endpoints & Architecture</Text>
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* Data Mode Selector */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Radio size={16} color={theme.colors.primary} />
            <Text style={styles.cardTitle}>Telemetry Source Mode</Text>
          </View>
          <Text style={styles.desc}>
            Demo mode simulates robot telemetry for demonstration. Live mode connects to your physical robot backend & MQTT broker without synthetic data.
          </Text>
          <View style={styles.modeRow}>
            <TouchableOpacity
              style={[styles.modeBtn, dataMode === 'DEMO' && styles.modeBtnActive]}
              onPress={() => setDataMode('DEMO')}
            >
              <Text style={[styles.modeText, dataMode === 'DEMO' && styles.modeTextActive]}>
                DEMO MODE
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modeBtn, dataMode === 'LIVE' && styles.modeBtnLive]}
              onPress={() => setDataMode('LIVE')}
            >
              <Text style={[styles.modeText, dataMode === 'LIVE' && styles.modeTextLive]}>
                LIVE ROBOT
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Endpoints Configuration */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Server size={16} color={theme.colors.primary} />
            <Text style={styles.cardTitle}>Backend & ESP32-CAM Endpoints</Text>
          </View>

          <Text style={styles.inputLabel}>REST / WebSocket Backend URL</Text>
          <TextInput
            style={styles.input}
            value={urlInput}
            onChangeText={setUrlInput}
            placeholder="http://192.168.1.100:8000/api"
            placeholderTextColor={theme.colors.textMuted}
            autoCapitalize="none"
          />

          <Text style={styles.inputLabel}>ESP32-CAM Stream URL</Text>
          <View style={styles.inputWithIcon}>
            <Camera size={15} color={theme.colors.textMuted} />
            <TextInput
              style={styles.inputInner}
              value={camInput}
              onChangeText={setCamInput}
              placeholder="http://192.168.1.150:81/stream"
              placeholderTextColor={theme.colors.textMuted}
              autoCapitalize="none"
            />
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>Save Endpoints</Text>
          </TouchableOpacity>
        </View>

        {/* System Architecture Summary */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Cpu size={16} color={theme.colors.primary} />
            <Text style={styles.cardTitle}>Robotics Architecture Pipeline</Text>
          </View>
          <Text style={styles.archText}>
            ESP32-CAM → Camera Stream → Edge-AI Inference → Waste Detection Result → Robot Controller (Motors, Load Cells, Ultrasonic, Safety Interlocks) → Backend / MQTT → Mobile App
          </Text>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: '800',
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.caption,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.cardTitle,
    fontWeight: '700',
  },
  desc: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  modeRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginTop: 6,
  },
  modeBtn: {
    flex: 1,
    backgroundColor: theme.colors.elevated,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    alignItems: 'center',
  },
  modeBtnActive: {
    borderColor: theme.colors.warning,
    backgroundColor: 'rgba(251, 191, 36, 0.14)',
  },
  modeBtnLive: {
    borderColor: theme.colors.success,
    backgroundColor: 'rgba(52, 211, 153, 0.14)',
  },
  modeText: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: '800',
  },
  modeTextActive: {
    color: theme.colors.warning,
  },
  modeTextLive: {
    color: theme.colors.success,
  },
  inputLabel: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  input: {
    backgroundColor: theme.colors.elevated,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    color: theme.colors.text,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 10,
    fontSize: 13,
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.elevated,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    gap: 8,
  },
  inputInner: {
    flex: 1,
    color: theme.colors.text,
    paddingVertical: 10,
    fontSize: 13,
  },
  saveBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.md,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnText: {
    color: '#0B1220',
    fontSize: 14,
    fontWeight: '800',
  },
  archText: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    lineHeight: 20,
  },
});

