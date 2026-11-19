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
  Play,
  Pause,
  RotateCcw,
  OctagonAlert,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Cpu,
  BatteryCharging,
  Sliders,
  CheckCircle2,
} from 'lucide-react-native';
import { DemoBadge } from '../../components/common/DemoBadge';
import { BIN_COLORS } from '../../constants/binColors';
import { BinCategory } from '../../types';

export const RobotControlScreen = () => {
  const [mode, setMode] = useState<'AUTO' | 'MANUAL'>('AUTO');
  const [selectedRobot, setSelectedRobot] = useState<'ROBOT-MED-01' | 'ROBOT-MED-02'>('ROBOT-MED-01');
  const [lastCommand, setLastCommand] = useState('System Idle • Standing by for mission');

  const sendCommand = (cmd: string, details?: string) => {
    setLastCommand(`MQTT Transmitted: ${cmd} ${details ? `(${details})` : ''} at ${new Date().toLocaleTimeString()}`);
    Alert.alert('Command Published to MQTT', `Topic: commands/${selectedRobot}\nPayload: {"action": "${cmd}", "details": "${details ?? ''}"}`);
  };

  const handleOpenBinDoor = (cat: BinCategory) => {
    const angle = (BIN_COLORS as any)[cat]?.chuteAngle ?? 0;
    sendCommand('open_bin', `${cat} Chute ${angle}°`);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Robot Teleoperation</Text>
          <Text style={styles.headerSubtitle}>Direct MQTT Telemetry & Chute Actuation</Text>
        </View>
        <DemoBadge isDemo />
      </View>

      {/* Target Robot Selector */}
      <View style={styles.robotPicker}>
        {(['ROBOT-MED-01', 'ROBOT-MED-02'] as const).map((id) => (
          <TouchableOpacity
            key={id}
            style={[styles.pickerBtn, selectedRobot === id && styles.pickerBtnActive]}
            onPress={() => setSelectedRobot(id)}
          >
            <Cpu size={14} color={selectedRobot === id ? '#FFFFFF' : '#94A3B8'} />
            <Text style={[styles.pickerBtnText, selectedRobot === id && styles.pickerBtnTextActive]}>
              {id === 'ROBOT-MED-01' ? 'AGV 01 (ICU)' : 'AGV 02 (Trauma)'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Mode Switcher: Auto vs Manual */}
      <View style={styles.modeCard}>
        <View style={styles.modeHeader}>
          <Text style={styles.modeTitle}>NAVIGATION MODE</Text>
          <View style={styles.modePill}>
            <Text style={styles.modePillText}>{mode} PILOT</Text>
          </View>
        </View>
        <View style={styles.modeButtons}>
          <TouchableOpacity
            style={[styles.modeToggle, mode === 'AUTO' && styles.modeAutoActive]}
            onPress={() => {
              setMode('AUTO');
              sendCommand('set_mode', 'AUTO');
            }}
          >
            <Text style={[styles.modeToggleText, mode === 'AUTO' && styles.textWhite]}>
              Autonomous SLAM Route
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeToggle, mode === 'MANUAL' && styles.modeManualActive]}
            onPress={() => {
              setMode('MANUAL');
              sendCommand('set_mode', 'MANUAL');
            }}
          >
            <Text style={[styles.modeToggleText, mode === 'MANUAL' && styles.textWhite]}>
              Manual Teleoperation
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick Mission Actions */}
      <View style={styles.actionsGrid}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => sendCommand('start_patrol')}>
          <Play size={18} color="#FFFFFF" />
          <Text style={styles.actionBtnText}>Start Mission</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionBtn, styles.pauseBtn]} onPress={() => sendCommand('pause_mission')}>
          <Pause size={18} color="#FFFFFF" />
          <Text style={styles.actionBtnText}>Pause</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionBtn, styles.dockBtn]} onPress={() => sendCommand('return_base')}>
          <RotateCcw size={18} color="#FFFFFF" />
          <Text style={styles.actionBtnText}>Return Base</Text>
        </TouchableOpacity>
      </View>

      {/* Emergency E-Stop Button */}
      <TouchableOpacity
        style={styles.estopBtn}
        onPress={() => sendCommand('EMERGENCY_STOP', 'Hazard Braking + All Bins Locked')}
      >
        <OctagonAlert size={22} color="#FFFFFF" />
        <Text style={styles.estopText}>EMERGENCY BRAKE & LOCK ALL DOORS</Text>
      </TouchableOpacity>

      {/* Servo Bin Door Manual Actuators */}
      <View style={styles.card}>
        <Text style={styles.cardSectionTitle}>SERVO BIN DOOR ACTUATORS (ESP32)</Text>
        <Text style={styles.cardSectionSubtitle}>Manually open test gate for 5 seconds</Text>

        <View style={styles.binDoorGrid}>
          {(['YELLOW', 'RED', 'WHITE', 'BLUE'] as BinCategory[]).map((cat) => {
            const color = (BIN_COLORS as any)[cat]?.hex ?? '#3B82F6';
            const angle = (BIN_COLORS as any)[cat]?.chuteAngle ?? 0;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.binDoorBtn, { borderColor: color }]}
                onPress={() => handleOpenBinDoor(cat)}
              >
                <View style={[styles.doorDot, { backgroundColor: color }]} />
                <Text style={styles.doorTitle}>{cat} BIN</Text>
                <Text style={styles.doorAngle}>{angle}° Servo Angle</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* D-Pad Directional Controller (Active in Manual Mode) */}
      {mode === 'MANUAL' && (
        <View style={styles.dpadCard}>
          <Text style={styles.cardSectionTitle}>TELEOPERATION JOYSTICK (MANUAL MODE)</Text>
          <View style={styles.dpadContainer}>
            <TouchableOpacity style={styles.dpadBtn} onPress={() => sendCommand('move_forward')}>
              <ArrowUp size={22} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={styles.dpadMiddleRow}>
              <TouchableOpacity style={styles.dpadBtn} onPress={() => sendCommand('turn_left')}>
                <ArrowLeft size={22} color="#FFFFFF" />
              </TouchableOpacity>
              <View style={styles.dpadCenter}>
                <Sliders size={18} color="#64748B" />
              </View>
              <TouchableOpacity style={styles.dpadBtn} onPress={() => sendCommand('turn_right')}>
                <ArrowRight size={22} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.dpadBtn} onPress={() => sendCommand('move_backward')}>
              <ArrowDown size={22} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Command Feedback Log */}
      <View style={styles.logCard}>
        <Text style={styles.logLabel}>ESP32 / MQTT TELEMETRY STATUS</Text>
        <Text style={styles.logText}>{lastCommand}</Text>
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
  robotPicker: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  pickerBtn: {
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
  pickerBtnActive: {
    backgroundColor: '#2563EB',
    borderColor: '#3B82F6',
  },
  pickerBtnText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
  },
  pickerBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  modeCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  modeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  modeTitle: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  modePill: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  modePillText: {
    color: '#60A5FA',
    fontSize: 10,
    fontWeight: '800',
  },
  modeButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  modeToggle: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: '#0F172A',
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  modeAutoActive: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  modeManualActive: {
    backgroundColor: '#F59E0B',
    borderColor: '#F59E0B',
  },
  modeToggleText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
  },
  textWhite: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 6,
  },
  pauseBtn: {
    backgroundColor: '#F59E0B',
  },
  dockBtn: {
    backgroundColor: '#64748B',
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  estopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DC2626',
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 16,
    gap: 8,
    shadowColor: '#EF4444',
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },
  estopText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 14,
  },
  cardSectionTitle: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  cardSectionSubtitle: {
    color: '#64748B',
    fontSize: 11,
    marginBottom: 12,
  },
  binDoorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  binDoorBtn: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#0F172A',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  doorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: 4,
  },
  doorTitle: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '800',
  },
  doorAngle: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 2,
  },
  dpadCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
    marginBottom: 14,
  },
  dpadContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  dpadMiddleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
    gap: 16,
  },
  dpadBtn: {
    width: 54,
    height: 54,
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dpadCenter: {
    width: 44,
    height: 44,
    backgroundColor: '#0F172A',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  logCard: {
    backgroundColor: '#0F172A',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  logLabel: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 4,
  },
  logText: {
    color: '#10B981',
    fontSize: 11,
    fontFamily: 'monospace',
  },
});

