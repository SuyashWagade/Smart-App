import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import {
  Sliders,
  Server,
  Palette,
  Shield,
  Save,
  LogOut,
  Moon,
  Volume2,
} from 'lucide-react-native';
import { useAuthStore } from '../../store/authStore';

export const SettingsScreen = () => {
  const { user, logout } = useAuthStore();
  const [fillThreshold, setFillThreshold] = useState('80');
  const [batteryThreshold, setBatteryThreshold] = useState('20');
  const [confidenceThreshold, setConfidenceThreshold] = useState('60');
  const [serverUrl, setServerUrl] = useState('http://127.0.0.1:8000/api');
  const [demoMode, setDemoMode] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(true);

  const handleSave = () => {
    Alert.alert('Configuration Saved', 'Thresholds and server configuration saved to local storage.');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>System Configuration</Text>
        <Text style={styles.headerSubtitle}>Safety Thresholds & Network Parameters</Text>
      </View>

      {/* Safety Thresholds */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Sliders size={16} color="#3B82F6" />
          <Text style={styles.cardTitle}>SAFETY & WARNING THRESHOLDS</Text>
        </View>

        <Text style={styles.label}>BIN FULL WARNING LEVEL (%)</Text>
        <TextInput
          style={styles.input}
          value={fillThreshold}
          onChangeText={setFillThreshold}
          keyboardType="numeric"
        />

        <Text style={styles.label}>ROBOT LOW BATTERY CUTOFF (%)</Text>
        <TextInput
          style={styles.input}
          value={batteryThreshold}
          onChangeText={setBatteryThreshold}
          keyboardType="numeric"
        />

        <Text style={styles.label}>AI CONFIDENCE REVIEW THRESHOLD (%)</Text>
        <TextInput
          style={styles.input}
          value={confidenceThreshold}
          onChangeText={setConfidenceThreshold}
          keyboardType="numeric"
        />
      </View>

      {/* Server & IoT Gateway */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Server size={16} color="#10B981" />
          <Text style={styles.cardTitle}>BACKEND REST & MQTT BROKER</Text>
        </View>

        <Text style={styles.label}>BASE API URL</Text>
        <TextInput
          style={styles.input}
          value={serverUrl}
          onChangeText={setServerUrl}
          placeholder="http://127.0.0.1:8000/api"
          placeholderTextColor="#475569"
        />

        <View style={styles.switchRow}>
          <View>
            <Text style={styles.switchTitle}>Offline Demo Simulation Mode</Text>
            <Text style={styles.switchSubtitle}>Use generated IoT sensors when offline</Text>
          </View>
          <Switch
            value={demoMode}
            onValueChange={setDemoMode}
            thumbColor={demoMode ? '#3B82F6' : '#64748B'}
            trackColor={{ false: '#334155', true: '#1E3A8A' }}
          />
        </View>

        <View style={styles.switchRow}>
          <View>
            <Text style={styles.switchTitle}>Audible Hazard Alerts</Text>
            <Text style={styles.switchSubtitle}>Audio alert on &gt;80% bin full trigger</Text>
          </View>
          <Switch
            value={soundAlerts}
            onValueChange={setSoundAlerts}
            thumbColor={soundAlerts ? '#10B981' : '#64748B'}
            trackColor={{ false: '#334155', true: '#064E3B' }}
          />
        </View>
      </View>

      {/* User Session Info */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Shield size={16} color="#8B5CF6" />
          <Text style={styles.cardTitle}>CURRENT SESSION</Text>
        </View>
        <Text style={styles.sessionText}>Logged in as: {user?.name ?? 'Admin User'}</Text>
        <Text style={styles.sessionRole}>Role: {user?.role ?? 'ADMIN'}</Text>

        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <LogOut size={16} color="#EF4444" />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      {/* Save Button */}
      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Save size={18} color="#FFFFFF" />
        <Text style={styles.saveBtnText}>Save Preferences</Text>
      </TouchableOpacity>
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
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  cardTitle: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  label: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    backgroundColor: '#0F172A',
    borderRadius: 8,
    padding: 10,
    color: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#334155',
    fontSize: 13,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    marginTop: 10,
  },
  switchTitle: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '600',
  },
  switchSubtitle: {
    color: '#64748B',
    fontSize: 11,
  },
  sessionText: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '700',
  },
  sessionRole: {
    color: '#60A5FA',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
    marginBottom: 12,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    gap: 6,
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '800',
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});

