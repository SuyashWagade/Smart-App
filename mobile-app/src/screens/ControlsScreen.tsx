import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Play,
  Pause,
  RotateCcw,
  Home,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Square,
  CheckCircle2,
  XCircle,
  Clock,
  Sliders,
} from 'lucide-react-native';
import { theme } from '../theme';
import { useRobotStore } from '../store/robotStore';
import { HeaderBar } from '../components/HeaderBar';
import { EmergencyStopButton } from '../components/EmergencyStopButton';
import { RobotOperatingMode } from '../types';

export const ControlsScreen: React.FC = () => {
  const {
    telemetry,
    commandHistory,
    sendCommand,
    setRobotMode,
    triggerEmergencyStop,
    clearEmergencyStop,
  } = useRobotStore();

  const [pendingConfirm, setPendingConfirm] = useState<{
    title: string;
    description: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  const isEstop = telemetry.mode === 'EMERGENCY_STOP';
  const isManual = telemetry.mode === 'MANUAL';

  const requestModeSwitch = (targetMode: RobotOperatingMode) => {
    if (isEstop || telemetry.mode === targetMode) return;
    setPendingConfirm({
      title: `Switch to ${targetMode} Mode?`,
      description:
        targetMode === 'MANUAL'
          ? 'Manual mode enables direct teleoperation. Ensure you have visual line-of-sight to the robot.'
          : 'Autonomous mode hands navigation back to onboard SLAM & obstacle avoidance.',
      onConfirm: async () => {
        await setRobotMode(targetMode);
      },
    });
  };

  const requestMissionAction = (cmd: string, label: string, desc: string) => {
    if (isEstop) return;
    setPendingConfirm({
      title: label,
      description: desc,
      onConfirm: async () => {
        await sendCommand(cmd, label);
      },
    });
  };

  const handleDrive = (direction: string) => {
    if (!isManual || isEstop) return;
    sendCommand('TELEOP_DRIVE', direction);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <HeaderBar
        title="Robot Controls"
        subtitle={`Mode: ${telemetry.mode} • Safe Teleoperation`}
      />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* Prominent Emergency Stop */}
        <EmergencyStopButton
          isStopped={isEstop}
          onTriggerStop={triggerEmergencyStop}
          onResetStop={clearEmergencyStop}
        />

        {/* Operating Mode Switcher */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Sliders size={16} color={theme.colors.primary} />
            <Text style={styles.cardTitle}>Operating Mode</Text>
          </View>
          <View style={styles.modeRow}>
            <TouchableOpacity
              style={[
                styles.modeBtn,
                telemetry.mode === 'AUTO' && styles.modeBtnActive,
                isEstop && styles.disabled,
              ]}
              onPress={() => requestModeSwitch('AUTO')}
              disabled={isEstop}
            >
              <Text
                style={[
                  styles.modeBtnText,
                  telemetry.mode === 'AUTO' && styles.modeBtnTextActive,
                ]}
              >
                Autonomous
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.modeBtn,
                telemetry.mode === 'MANUAL' && styles.modeBtnManualActive,
                isEstop && styles.disabled,
              ]}
              onPress={() => requestModeSwitch('MANUAL')}
              disabled={isEstop}
            >
              <Text
                style={[
                  styles.modeBtnText,
                  telemetry.mode === 'MANUAL' && styles.modeBtnManualText,
                ]}
              >
                Manual
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Mission Lifecycle Controls */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Mission Commands</Text>
          <View style={styles.missionGrid}>
            <TouchableOpacity
              style={[styles.missionBtn, isEstop && styles.disabled]}
              disabled={isEstop}
              onPress={() =>
                requestMissionAction(
                  'START_MISSION',
                  'Start Collection Mission?',
                  'Robot will begin autonomous ward patrol and waste collection.'
                )
              }
            >
              <Play size={18} color={theme.colors.success} />
              <Text style={styles.missionBtnText}>Start</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.missionBtn, isEstop && styles.disabled]}
              disabled={isEstop}
              onPress={() => sendCommand('PAUSE_MISSION', 'Mission paused')}
            >
              <Pause size={18} color={theme.colors.warning} />
              <Text style={styles.missionBtnText}>Pause</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.missionBtn, isEstop && styles.disabled]}
              disabled={isEstop}
              onPress={() => sendCommand('RESUME_MISSION', 'Mission resumed')}
            >
              <RotateCcw size={18} color={theme.colors.primary} />
              <Text style={styles.missionBtnText}>Resume</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.missionBtn, isEstop && styles.disabled]}
              disabled={isEstop}
              onPress={() =>
                requestMissionAction(
                  'RETURN_TO_BASE',
                  'Return to Charging Station?',
                  'Robot will abort current stops and navigate back to the charging dock.'
                )
              }
            >
              <Home size={18} color={theme.colors.secondary} />
              <Text style={styles.missionBtnText}>Dock</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Directional Pad (Active Only in Manual Mode) */}
        <View style={styles.card}>
          <View style={styles.dpadHeader}>
            <Text style={styles.cardTitle}>Manual Directional Pad</Text>
            <Text style={styles.dpadSub}>
              {isManual && !isEstop
                ? 'Manual Teleop Armed'
                : 'Switch to MANUAL mode to enable'}
            </Text>
          </View>

          <View style={[styles.dpadBox, (!isManual || isEstop) && styles.disabled]}>
            <TouchableOpacity
              style={styles.dpadBtn}
              disabled={!isManual || isEstop}
              onPress={() => handleDrive('FORWARD')}
            >
              <ArrowUp size={24} color={theme.colors.primary} />
            </TouchableOpacity>

            <View style={styles.dpadMidRow}>
              <TouchableOpacity
                style={styles.dpadBtn}
                disabled={!isManual || isEstop}
                onPress={() => handleDrive('TURN_LEFT')}
              >
                <ArrowLeft size={24} color={theme.colors.primary} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.dpadBtn, styles.dpadStopBtn]}
                disabled={!isManual || isEstop}
                onPress={() => handleDrive('STOP')}
              >
                <Square size={18} color={theme.colors.danger} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.dpadBtn}
                disabled={!isManual || isEstop}
                onPress={() => handleDrive('TURN_RIGHT')}
              >
                <ArrowRight size={24} color={theme.colors.primary} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.dpadBtn}
              disabled={!isManual || isEstop}
              onPress={() => handleDrive('REVERSE')}
            >
              <ArrowDown size={24} color={theme.colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Command Acknowledgement Log */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Command Acknowledgement Log</Text>
          <View style={styles.ackList}>
            {commandHistory.slice(0, 6).map((ack) => {
              const color =
                ack.status === 'ACKNOWLEDGED'
                  ? theme.colors.success
                  : ack.status === 'REJECTED' || ack.status === 'TIMEOUT'
                  ? theme.colors.danger
                  : theme.colors.warning;
              const Icon =
                ack.status === 'ACKNOWLEDGED'
                  ? CheckCircle2
                  : ack.status === 'REJECTED'
                  ? XCircle
                  : Clock;

              return (
                <View key={ack.id} style={styles.ackRow}>
                  <Icon size={15} color={color} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.ackCmd}>
                      {ack.command} {ack.detail ? `• ${ack.detail}` : ''}
                    </Text>
                    <Text style={styles.ackTime}>
                      {new Date(ack.timestamp).toLocaleTimeString()}
                    </Text>
                  </View>
                  <Text style={[styles.ackStatus, { color }]}>{ack.status}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Deliberate Confirmation Modal */}
      <Modal transparent visible={pendingConfirm !== null} animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{pendingConfirm?.title}</Text>
            <Text style={styles.modalBody}>{pendingConfirm?.description}</Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setPendingConfirm(null)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmBtn}
                onPress={async () => {
                  const fn = pendingConfirm?.onConfirm;
                  setPendingConfirm(null);
                  if (fn) await fn();
                }}
              >
                <Text style={styles.confirmText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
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
  modeRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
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
    backgroundColor: 'rgba(34, 211, 238, 0.16)',
    borderColor: theme.colors.primary,
  },
  modeBtnManualActive: {
    backgroundColor: 'rgba(251, 191, 36, 0.16)',
    borderColor: theme.colors.warning,
  },
  modeBtnText: {
    color: theme.colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  modeBtnTextActive: {
    color: theme.colors.primary,
    fontWeight: '800',
  },
  modeBtnManualText: {
    color: theme.colors.warning,
    fontWeight: '800',
  },
  missionGrid: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  missionBtn: {
    flex: 1,
    backgroundColor: theme.colors.elevated,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 6,
  },
  missionBtnText: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  dpadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dpadSub: {
    color: theme.colors.textSecondary,
    fontSize: 11,
  },
  dpadBox: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  dpadMidRow: {
    flexDirection: 'row',
    gap: 16,
  },
  dpadBtn: {
    width: 60,
    height: 60,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.elevated,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dpadStopBtn: {
    borderColor: 'rgba(248, 113, 113, 0.45)',
    backgroundColor: 'rgba(248, 113, 113, 0.12)',
  },
  disabled: {
    opacity: 0.42,
  },
  ackList: {
    gap: 10,
  },
  ackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  ackCmd: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  ackTime: {
    color: theme.colors.textMuted,
    fontSize: 10,
    marginTop: 1,
  },
  ackStatus: {
    fontSize: 10,
    fontWeight: '800',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    padding: theme.spacing.xl,
  },
  modalCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.xl,
  },
  modalTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: '800',
  },
  modalBody: {
    color: theme.colors.textSecondary,
    fontSize: theme.typography.body,
    marginTop: 8,
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginTop: theme.spacing.xl,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: theme.colors.elevated,
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    alignItems: 'center',
  },
  cancelText: {
    color: theme.colors.textSecondary,
    fontWeight: '700',
  },
  confirmBtn: {
    flex: 1,
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    alignItems: 'center',
  },
  confirmText: {
    color: '#0B1220',
    fontWeight: '800',
  },
});

