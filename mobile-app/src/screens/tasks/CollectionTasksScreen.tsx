import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import {
  CheckSquare,
  Clock,
  Plus,
  User,
  Navigation,
  CheckCircle2,
  Calendar,
  X,
} from 'lucide-react-native';
import { DemoBadge } from '../../components/common/DemoBadge';
import { INITIAL_TASKS } from '../../services/mockData';
import { CollectionTask, TaskStatus } from '../../types';

export const CollectionTasksScreen = () => {
  const [tasks, setTasks] = useState<CollectionTask[]>(INITIAL_TASKS);
  const [filter, setFilter] = useState<'ALL' | TaskStatus>('ALL');
  const [modalVisible, setModalVisible] = useState(false);
  const [newWard, setNewWard] = useState('ICU Ward B');
  const [newNotes, setNewNotes] = useState('');

  const filtered = filter === 'ALL' ? tasks : tasks.filter((t) => t.status === filter);

  const handleCreateTask = () => {
    if (!newWard.trim()) return;
    const newTask: CollectionTask = {
      id: `TASK-${Math.floor(100 + Math.random() * 900)}`,
      wardId: 'WARD-NEW',
      wardName: newWard,
      vehicleId: 'ROBOT-MED-01',
      vehicleName: 'Bio-Carrier AGV 01',
      assignedTo: 'Rahul Shinde (Handler)',
      status: 'PENDING',
      notes: newNotes || 'Routine collection round scheduled.',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: null,
    };
    setTasks([newTask, ...tasks]);
    setModalVisible(false);
    setNewNotes('');
    Alert.alert('Task Dispatched', `Robot assigned to ${newWard}. Navigation waypoint transmitted.`);
  };

  const handleCompleteTask = (id: string) => {
    setTasks(
      tasks.map((t) =>
        t.id === id ? { ...t, status: 'COMPLETED', completedAt: new Date().toISOString() } : t
      )
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Collection Tasks</Text>
          <Text style={styles.headerSubtitle}>Ward Biohazard Clearance Orders</Text>
        </View>
        <DemoBadge isDemo />
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        {(['ALL', 'PENDING', 'IN_PROGRESS', 'COMPLETED'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.filterTab, filter === tab && styles.filterTabActive]}
            onPress={() => setFilter(tab)}
          >
            <Text style={[styles.filterTabText, filter === tab && styles.filterTabTextActive]}>
              {tab.replace('_', ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Add Task Button */}
      <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
        <Plus size={18} color="#FFFFFF" />
        <Text style={styles.addBtnText}>Dispatch New Collection Task</Text>
      </TouchableOpacity>

      {/* Task Cards */}
      {filtered.map((task) => {
        const isDone = task.status === 'COMPLETED';
        const inProgress = task.status === 'IN_PROGRESS';
        return (
          <View key={task.id} style={styles.taskCard}>
            <View style={styles.taskCardHeader}>
              <View>
                <Text style={styles.taskId}>{task.id}</Text>
                <Text style={styles.wardName}>{task.wardName}</Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  isDone
                    ? styles.statusDone
                    : inProgress
                    ? styles.statusProgress
                    : styles.statusPending,
                ]}
              >
                <Text style={styles.statusText}>{task.status.replace('_', ' ')}</Text>
              </View>
            </View>

            <Text style={styles.taskNotes}>{task.notes}</Text>

            <View style={styles.metaRow}>
              <View style={styles.metaItem}>
                <Navigation size={12} color="#94A3B8" />
                <Text style={styles.metaText}>{task.vehicleName ?? 'Unassigned'}</Text>
              </View>
              <View style={styles.metaItem}>
                <User size={12} color="#94A3B8" />
                <Text style={styles.metaText}>{task.assignedTo ?? 'Staff'}</Text>
              </View>
            </View>

            {!isDone && (
              <TouchableOpacity
                style={styles.completeBtn}
                onPress={() => handleCompleteTask(task.id)}
              >
                <CheckCircle2 size={14} color="#10B981" />
                <Text style={styles.completeBtnText}>Mark Completed</Text>
              </TouchableOpacity>
            )}
          </View>
        );
      })}

      {/* Modal for creating task */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Dispatch Collection Task</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={20} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>TARGET HOSPITAL WARD</Text>
            <TextInput
              style={styles.modalInput}
              value={newWard}
              onChangeText={setNewWard}
              placeholder="e.g. Oncology Ward, Room 402"
              placeholderTextColor="#64748B"
            />

            <Text style={styles.inputLabel}>COLLECTION NOTES & HAZARD LEVEL</Text>
            <TextInput
              style={[styles.modalInput, { height: 70 }]}
              value={newNotes}
              onChangeText={setNewNotes}
              placeholder="e.g. Expired cytotoxic drugs require double confirmation"
              placeholderTextColor="#64748B"
              multiline
            />

            <TouchableOpacity style={styles.submitBtn} onPress={handleCreateTask}>
              <CheckSquare size={16} color="#FFFFFF" />
              <Text style={styles.submitBtnText}>Confirm & Transmit to AGV</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  filterRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 14,
  },
  filterTab: {
    flex: 1,
    backgroundColor: '#1E293B',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  filterTabActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  filterTabText: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '700',
  },
  filterTabTextActive: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    borderRadius: 10,
    marginBottom: 16,
    gap: 8,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  taskCard: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  taskCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  taskId: {
    color: '#60A5FA',
    fontSize: 11,
    fontWeight: '800',
  },
  wardName: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '800',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusDone: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
  },
  statusProgress: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
  },
  statusPending: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
  },
  statusText: {
    color: '#F8FAFC',
    fontSize: 10,
    fontWeight: '800',
  },
  taskNotes: {
    color: '#CBD5E1',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 16,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 8,
    marginBottom: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    color: '#94A3B8',
    fontSize: 11,
  },
  completeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F172A',
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    gap: 6,
    marginTop: 4,
  },
  completeBtnText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '800',
  },
  inputLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 8,
  },
  modalInput: {
    backgroundColor: '#0F172A',
    borderRadius: 8,
    padding: 10,
    color: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#334155',
    fontSize: 13,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 18,
    gap: 6,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});

