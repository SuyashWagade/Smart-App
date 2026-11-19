import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { User, ShieldCheck, Mail, Plus } from 'lucide-react-native';
import { DemoBadge } from '../../components/common/DemoBadge';
import { ROLE_COLORS } from '../../constants/roles';

export const UsersScreen = () => {
  const users = [
    { id: '1', name: 'Dr. Suresh Mehta', role: 'ADMIN', email: 'admin@hospital.org', active: true },
    { id: '2', name: 'Vikram Joshi', role: 'SUPERVISOR', email: 'supervisor@hospital.org', active: true },
    { id: '3', name: 'Rahul Shinde', role: 'HANDLER', email: 'handler@hospital.org', active: true },
    { id: '4', name: 'Anjali Deshmukh', role: 'AUDITOR', email: 'auditor@hospital.org', active: true },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>User & Role Access</Text>
          <Text style={styles.headerSubtitle}>Role-Based Access Control (RBAC)</Text>
        </View>
        <DemoBadge isDemo />
      </View>

      {users.map((u) => {
        const color = (ROLE_COLORS as any)[u.role] ?? '#3B82F6';
        return (
          <View key={u.id} style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.userIcon}>
                <User size={18} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.userName}>{u.name}</Text>
                <Text style={styles.userEmail}>{u.email}</Text>
              </View>
              <View style={[styles.roleBadge, { backgroundColor: `${color}25`, borderColor: color }]}>
                <Text style={[styles.roleText, { color }]}>{u.role}</Text>
              </View>
            </View>
          </View>
        );
      })}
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
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '800',
  },
  userEmail: {
    color: '#64748B',
    fontSize: 11,
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  roleText: {
    fontSize: 10,
    fontWeight: '800',
  },
});

