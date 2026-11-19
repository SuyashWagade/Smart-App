import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import {
  ShieldAlert,
  Cpu,
  Layers,
  FileText,
  Heart,
  Scale,
  Camera,
  Activity,
  CheckCircle2,
} from 'lucide-react-native';
import { BIN_COLORS } from '../../constants/binColors';

export const AboutProjectScreen = () => {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Title Hero */}
      <View style={styles.heroCard}>
        <View style={styles.logoIcon}>
          <ShieldAlert size={36} color="#3B82F6" />
        </View>
        <Text style={styles.title}>Smart Mobile Medical-Waste Collection System</Text>
        <Text style={styles.subtitle}>
          Enterprise IoT & Edge-AI Autonomous Segregation Platform
        </Text>
        <View style={styles.versionBadge}>
          <Text style={styles.versionText}>Version 2.0 • CPCB BMW 2016 Compliant</Text>
        </View>
      </View>

      {/* System Objectives */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Layers size={18} color="#3B82F6" />
          <Text style={styles.cardTitle}>SYSTEM OBJECTIVE & PROBLEM STATEMENT</Text>
        </View>
        <Text style={styles.bodyText}>
          Hospitals produce tons of hazardous biomedical waste daily. Manual sorting by staff causes
          accidental needle-stick injuries, cross-contamination, and severe non-compliance with the
          Central Pollution Control Board (CPCB) regulations.
        </Text>
        <Text style={styles.bodyText}>
          This autonomous system combines an autonomous mobile robot (AGV), embedded ESP32 sensors,
          a Raspberry Pi Edge-AI vision camera running YOLOv8n, and a real-time mobile app to automate
          point-of-care waste classification, chute actuation, and regulatory manifests.
        </Text>
      </View>

      {/* CPCB 2016 Color Coding Standards */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Scale size={18} color="#F59E0B" />
          <Text style={styles.cardTitle}>CPCB BMW RULES 2016 COLOR CODING</Text>
        </View>

        {Object.values(BIN_COLORS).map((bin) => (
          <View key={bin.code} style={[styles.cpcbItem, { borderLeftColor: bin.hex }]}>
            <View style={styles.cpcbTop}>
              <View style={[styles.cpcbDot, { backgroundColor: bin.hex }]} />
              <Text style={styles.cpcbTitle}>{bin.cpcbLabel}</Text>
            </View>
            <Text style={styles.cpcbDesc}>Items: {bin.description}</Text>
            <Text style={styles.cpcbTreatment}>Treatment: {bin.treatment}</Text>
          </View>
        ))}
      </View>

      {/* Hardware Architecture */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Cpu size={18} color="#10B981" />
          <Text style={styles.cardTitle}>HARDWARE & EDGE-AI SPECIFICATIONS</Text>
        </View>

        <View style={styles.specRow}>
          <Text style={styles.specKey}>ESP32 Controller:</Text>
          <Text style={styles.specVal}>Dual-Core Xtensa 240MHz, WiFi + FreeRTOS</Text>
        </View>
        <View style={styles.specRow}>
          <Text style={styles.specKey}>Load Cells:</Text>
          <Text style={styles.specVal}>4x HX711 24-bit ADC, ±5g precision</Text>
        </View>
        <View style={styles.specRow}>
          <Text style={styles.specKey}>Fill Level Sensors:</Text>
          <Text style={styles.specVal}>4x HC-SR04 Ultrasonic Range Transducers</Text>
        </View>
        <View style={styles.specRow}>
          <Text style={styles.specKey}>GPS Navigation:</Text>
          <Text style={styles.specVal}>U-Blox NEO-6M High Precision Satellite Receiver</Text>
        </View>
        <View style={styles.specRow}>
          <Text style={styles.specKey}>Edge AI Node:</Text>
          <Text style={styles.specVal}>Raspberry Pi 4B+ (4GB), CSI Camera Module</Text>
        </View>
        <View style={styles.specRow}>
          <Text style={styles.specKey}>Vision Model:</Text>
          <Text style={styles.specVal}>YOLOv8n ONNX C++17 Runtime, 640x640 Input</Text>
        </View>
        <View style={styles.specRow}>
          <Text style={styles.specKey}>Chute Actuation:</Text>
          <Text style={styles.specVal}>SG90 Servo Motors (0°, 90°, 180°, 270° gates)</Text>
        </View>
      </View>

      {/* Software Architecture */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <FileText size={18} color="#8B5CF6" />
          <Text style={styles.cardTitle}>SOFTWARE & COMMUNICATION ARCHITECTURE</Text>
        </View>
        <Text style={styles.bodyText}>
          • Mobile Client: React Native + Expo + TypeScript + Zustand + Lucide Icons{'\n'}
          • Backend Service: Node.js / FastAPI + SQLite / PostgreSQL + Prisma ORM{'\n'}
          • IoT Broker: Eclipse Mosquitto MQTT (Port 1883) with QoS 1 subscriptions{'\n'}
          • Push Alerts: Firebase Cloud Messaging (FCM) & WebSockets (Socket.io){'\n'}
          • Security: Role-Based Access Control (Admin, Supervisor, Handler, Auditor)
        </Text>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Heart size={16} color="#EF4444" />
        <Text style={styles.footerText}>Built for Healthcare Safety & Autonomous Robotics</Text>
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
  heroCard: {
    backgroundColor: '#1E293B',
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  logoIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#0F172A',
    borderWidth: 2,
    borderColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '900',
    textAlign: 'center',
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
  versionBadge: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginTop: 10,
  },
  versionText: {
    color: '#60A5FA',
    fontSize: 11,
    fontWeight: '700',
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
  bodyText: {
    color: '#CBD5E1',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 8,
  },
  cpcbItem: {
    backgroundColor: '#0F172A',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cpcbTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  cpcbDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  cpcbTitle: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '800',
  },
  cpcbDesc: {
    color: '#94A3B8',
    fontSize: 11,
    lineHeight: 16,
  },
  cpcbTreatment: {
    color: '#60A5FA',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 4,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  specKey: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  specVal: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
    textAlign: 'right',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    gap: 6,
  },
  footerText: {
    color: '#64748B',
    fontSize: 11,
  },
});

