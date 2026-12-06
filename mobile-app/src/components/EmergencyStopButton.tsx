import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { OctagonAlert, RotateCcw } from 'lucide-react-native';
import { theme } from '../theme';

interface EmergencyStopButtonProps {
  isStopped: boolean;
  onTriggerStop: () => void;
  onResetStop: () => void;
}

export const EmergencyStopButton: React.FC<EmergencyStopButtonProps> = ({
  isStopped,
  onTriggerStop,
  onResetStop,
}) => {
  const [confirmResetVisible, setConfirmResetVisible] = useState(false);

  if (isStopped) {
    return (
      <>
        <View style={styles.activeBanner}>
          <OctagonAlert size={22} color={theme.colors.danger} />
          <View style={{ flex: 1 }}>
            <Text style={styles.activeTitle}>EMERGENCY STOP ENGAGED</Text>
            <Text style={styles.activeSub}>
              Drive motors halted and chute actuators locked.
            </Text>
          </View>
          <TouchableOpacity
            style={styles.resetBtn}
            onPress={() => setConfirmResetVisible(true)}
            activeOpacity={0.8}
          >
            <RotateCcw size={14} color={theme.colors.text} />
            <Text style={styles.resetText}>Reset</Text>
          </TouchableOpacity>
        </View>

        <Modal transparent visible={confirmResetVisible} animationType="fade">
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Reset Emergency Interlock?</Text>
              <Text style={styles.modalBody}>
                Confirm the physical path around the robot is clear before releasing the E-Stop lock.
              </Text>
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setConfirmResetVisible(false)}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.confirmBtn}
                  onPress={() => {
                    setConfirmResetVisible(false);
                    onResetStop();
                  }}
                >
                  <Text style={styles.confirmText}>Release E-Stop</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </>
    );
  }

  return (
    <TouchableOpacity
      style={styles.estopBtn}
      onPress={onTriggerStop}
      activeOpacity={0.82}
    >
      <OctagonAlert size={22} color="#FFFFFF" />
      <Text style={styles.estopText}>EMERGENCY STOP</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  estopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DC2626',
    borderWidth: 2,
    borderColor: '#FCA5A5',
    borderRadius: theme.radius.lg,
    paddingVertical: 16,
    gap: 10,
    shadowColor: '#EF4444',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  estopText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1,
  },
  activeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(248, 113, 113, 0.14)',
    borderWidth: 1.5,
    borderColor: theme.colors.danger,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    gap: 12,
  },
  activeTitle: {
    color: theme.colors.danger,
    fontSize: 13,
    fontWeight: '900',
  },
  activeSub: {
    color: theme.colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.elevated,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: theme.radius.md,
    gap: 5,
  },
  resetText: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: '700',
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

