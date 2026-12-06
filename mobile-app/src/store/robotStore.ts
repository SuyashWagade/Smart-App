import { create } from 'zustand';
import {
  AppDataMode,
  BinLevel,
  CollectionPoint,
  CommandAck,
  DetectionEvent,
  RobotAlert,
  RobotOperatingMode,
  RobotTelemetry,
  SensorReading,
  WasteLogRecord,
} from '../types';
import { CONFIDENCE_AUTO_THRESHOLD, WasteCategoryId } from '../constants/wasteCategories';

// ─── Demo Data (Clearly Separated from Live Robot State) ────────────────────

const DEMO_TELEMETRY: RobotTelemetry = {
  robotId: 'MEDBOT-AGV-01',
  robotName: 'MedBot Autonomous Unit 01',
  online: true,
  mode: 'AUTO',
  batteryPct: 84,
  isCharging: false,
  location: {
    lat: 18.5204,
    lng: 73.8567,
    accuracyMeters: 1.8,
    headingDeg: 42,
    speedMps: 0.85,
    indoorZone: 'Level 2 • ICU Corridor B',
    timestamp: new Date().toISOString(),
  },
  recentPath: [
    { lat: 18.5199, lng: 73.8561 },
    { lat: 18.5201, lng: 73.8563 },
    { lat: 18.5202, lng: 73.8565 },
    { lat: 18.5204, lng: 73.8567 },
  ],
  mission: {
    id: 'MSN-204',
    name: 'Morning Ward Sweep',
    targetWard: 'ICU Complex B → Trauma Bay 2',
    progressPct: 68,
    waypointsCompleted: 4,
    waypointsTotal: 6,
    etaMinutes: 6,
    status: 'ACTIVE',
  },
  obstacleDetected: false,
  obstacleDistanceCm: 145,
  collectedTodayKg: 38.6,
  totalWeightKg: 14.2,
  lastCommTime: new Date().toISOString(),
};

const DEMO_BINS: BinLevel[] = [
  {
    category: 'YELLOW',
    fillPct: 76,
    weightKg: 6.4,
    maxCapacityKg: 10,
    status: 'WARNING',
    lastUpdated: new Date().toISOString(),
  },
  {
    category: 'RED',
    fillPct: 52,
    weightKg: 4.1,
    maxCapacityKg: 10,
    status: 'OK',
    lastUpdated: new Date().toISOString(),
  },
  {
    category: 'WHITE',
    fillPct: 34,
    weightKg: 1.8,
    maxCapacityKg: 5,
    status: 'OK',
    lastUpdated: new Date().toISOString(),
  },
  {
    category: 'BLUE',
    fillPct: 41,
    weightKg: 1.9,
    maxCapacityKg: 8,
    status: 'OK',
    lastUpdated: new Date().toISOString(),
  },
];

const DEMO_SENSORS: SensorReading[] = [
  {
    id: 'SENS-CAM',
    name: 'ESP32-CAM Vision',
    type: 'ESP32_CAM',
    status: 'OK',
    reading: 'Stream Active • 24 FPS',
    lastUpdated: 'Just now',
  },
  {
    id: 'SENS-US',
    name: 'Ultrasonic Bin Array',
    type: 'ULTRASONIC',
    status: 'OK',
    reading: '4/4 Channels Nominal',
    lastUpdated: '1s ago',
  },
  {
    id: 'SENS-LC',
    name: 'HX711 Load Cells',
    type: 'LOAD_CELL',
    status: 'OK',
    reading: '14.20 kg Total (±5g)',
    lastUpdated: '1s ago',
  },
  {
    id: 'SENS-GPS',
    name: 'NEO-6M GPS / Odometry',
    type: 'GPS',
    status: 'OK',
    reading: '3D Fix • ±1.8m',
    lastUpdated: '2s ago',
  },
];

const DEMO_DETECTIONS: DetectionEvent[] = [
  {
    id: 'DET-901',
    itemName: 'Blood-Soiled Surgical Gauze',
    suggestedCategory: 'YELLOW',
    finalCategory: 'YELLOW',
    confidence: 0.94,
    timestamp: new Date(Date.now() - 45_000).toISOString(),
    status: 'APPROVED',
    ruleValidationNote: 'Validated: Confidence 94% ≥ 78% threshold.',
    boundingBox: { xPct: 24, yPct: 22, widthPct: 48, heightPct: 46 },
    source: 'ESP32_CAM',
  },
  {
    id: 'DET-902',
    itemName: 'Hypodermic Needle & Syringe',
    suggestedCategory: 'WHITE',
    finalCategory: 'WHITE',
    confidence: 0.71,
    timestamp: new Date(Date.now() - 180_000).toISOString(),
    status: 'PENDING_REVIEW',
    ruleValidationNote: 'Manual Review Required: Sharps rule + Confidence < 78%.',
    boundingBox: { xPct: 30, yPct: 28, widthPct: 42, heightPct: 38 },
    source: 'ESP32_CAM',
  },
  {
    id: 'DET-903',
    itemName: 'Contaminated IV Tubing Set',
    suggestedCategory: 'RED',
    finalCategory: 'RED',
    confidence: 0.89,
    timestamp: new Date(Date.now() - 420_000).toISOString(),
    status: 'APPROVED',
    ruleValidationNote: 'Validated: Confidence 89% ≥ 78% threshold.',
    boundingBox: { xPct: 20, yPct: 25, widthPct: 55, heightPct: 44 },
    source: 'EDGE_AI',
  },
];

const DEMO_LOGS: WasteLogRecord[] = [
  {
    id: 'COL-2601',
    category: 'YELLOW',
    weightKg: 2.4,
    timestamp: new Date(Date.now() - 600_000).toISOString(),
    location: 'ICU Complex B',
    confidence: 0.94,
    status: 'VERIFIED',
    handler: 'Auto-Gate + Nurse Ananya',
  },
  {
    id: 'COL-2600',
    category: 'WHITE',
    weightKg: 0.85,
    timestamp: new Date(Date.now() - 2_400_000).toISOString(),
    location: 'Trauma Bay 2',
    confidence: 0.74,
    status: 'MANUAL_OVERRIDE',
    handler: 'Supervisor R. Shinde',
  },
  {
    id: 'COL-2599',
    category: 'RED',
    weightKg: 3.1,
    timestamp: new Date(Date.now() - 4_800_000).toISOString(),
    location: 'Operation Theatre 1',
    confidence: 0.91,
    status: 'VERIFIED',
    handler: 'Auto-Gate',
  },
  {
    id: 'COL-2598',
    category: 'BLUE',
    weightKg: 1.6,
    timestamp: new Date(Date.now() - 7_200_000).toISOString(),
    location: 'Central Pharmacy',
    confidence: 0.88,
    status: 'VERIFIED',
    handler: 'Auto-Gate',
  },
  {
    id: 'COL-2597',
    category: 'YELLOW',
    weightKg: 4.2,
    timestamp: new Date(Date.now() - 10_800_000).toISOString(),
    location: 'Isolation Ward 3',
    confidence: 0.96,
    status: 'VERIFIED',
    handler: 'Auto-Gate',
  },
];

const DEMO_ALERTS: RobotAlert[] = [
  {
    id: 'ALT-101',
    type: 'BIN_FULL',
    severity: 'WARNING',
    title: 'Yellow Bin Approaching Capacity (76%)',
    description: 'Infectious waste compartment in MEDBOT-AGV-01 is nearing the 80% threshold. Plan transfer to Central Biohazard Hub.',
    timestamp: new Date(Date.now() - 300_000).toISOString(),
    acknowledged: false,
    resolved: false,
    actionLabel: 'Schedule Empty',
  },
  {
    id: 'ALT-102',
    type: 'OBSTACLE',
    severity: 'INFO',
    title: 'Corridor Obstacle Cleared',
    description: 'Ultrasonic/LiDAR detected mobile stretcher at 45cm in ICU Corridor B. Robot paused and rerouted safely.',
    timestamp: new Date(Date.now() - 1_200_000).toISOString(),
    acknowledged: true,
    resolved: false,
  },
  {
    id: 'ALT-103',
    type: 'SENSOR_FAILURE',
    severity: 'CRITICAL',
    title: 'Sharps Detection Requires Verification',
    description: 'ESP32-CAM confidence fell below 78% on sharp object in Trauma Bay 2. Interlock held chute closed pending review.',
    timestamp: new Date(Date.now() - 180_000).toISOString(),
    acknowledged: false,
    resolved: false,
    actionLabel: 'Review in Scanner',
  },
];

const DEMO_COLLECTION_POINTS: CollectionPoint[] = [
  { id: 'WP-1', name: 'ICU Complex B', ward: 'Level 2 East', lat: 18.5206, lng: 73.8569, binSummary: 'Yellow 76%', priority: 'HIGH' },
  { id: 'WP-2', name: 'Trauma Bay 2', ward: 'Level 2 North', lat: 18.5209, lng: 73.8564, binSummary: 'Red 52%', priority: 'NORMAL' },
  { id: 'WP-3', name: 'Operation Theatre 1', ward: 'Level 2 West', lat: 18.5201, lng: 73.8560, binSummary: 'White 34%', priority: 'NORMAL' },
  { id: 'WP-4', name: 'Central Disposal Dock', ward: 'Ground Hub', lat: 18.5197, lng: 73.8566, binSummary: 'Charging Station', priority: 'NORMAL' },
];

// ─── Store Interface ─────────────────────────────────────────────────────────

interface RobotStoreState {
  dataMode: AppDataMode;
  isLoading: boolean;
  backendUrl: string;
  cameraStreamUrl: string;
  cameraConnected: boolean;

  telemetry: RobotTelemetry;
  bins: BinLevel[];
  sensors: SensorReading[];
  detections: DetectionEvent[];
  wasteLogs: WasteLogRecord[];
  alerts: RobotAlert[];
  collectionPoints: CollectionPoint[];
  commandHistory: CommandAck[];

  // Actions
  setDataMode: (mode: AppDataMode) => void;
  setBackendUrl: (url: string) => void;
  setCameraStreamUrl: (url: string) => void;
  refreshTelemetry: () => Promise<void>;
  sendCommand: (command: string, detail?: string) => Promise<CommandAck>;
  setRobotMode: (mode: RobotOperatingMode) => Promise<void>;
  triggerEmergencyStop: () => Promise<void>;
  clearEmergencyStop: () => Promise<void>;
  selectDestination: (point: CollectionPoint) => Promise<void>;
  simulateDemoScan: (presetCategory?: WasteCategoryId) => Promise<DetectionEvent>;
  approveDetection: (id: string) => void;
  overrideDetection: (id: string, category: WasteCategoryId) => void;
  acknowledgeAlert: (id: string) => void;
  resolveAlert: (id: string) => void;
}

export const useRobotStore = create<RobotStoreState>((set, get) => ({
  dataMode: 'DEMO',
  isLoading: false,
  backendUrl: 'http://192.168.1.100:8000/api',
  cameraStreamUrl: 'http://192.168.1.150:81/stream',
  cameraConnected: true,

  telemetry: DEMO_TELEMETRY,
  bins: DEMO_BINS,
  sensors: DEMO_SENSORS,
  detections: DEMO_DETECTIONS,
  wasteLogs: DEMO_LOGS,
  alerts: DEMO_ALERTS,
  collectionPoints: DEMO_COLLECTION_POINTS,
  commandHistory: [
    {
      id: 'CMD-001',
      command: 'START_MISSION',
      detail: 'MSN-204 Morning Ward Sweep',
      status: 'ACKNOWLEDGED',
      timestamp: new Date(Date.now() - 900_000).toISOString(),
    },
  ],

  setDataMode: (mode) => {
    if (mode === 'LIVE') {
      // In LIVE mode, do not show fake GPS or fake online telemetry until backend/MQTT responds
      set({
        dataMode: 'LIVE',
        cameraConnected: false,
        telemetry: {
          ...get().telemetry,
          online: false,
          mode: 'IDLE',
          location: null,
          mission: null,
          obstacleDetected: false,
          obstacleDistanceCm: null,
        },
        sensors: get().sensors.map((s) => ({
          ...s,
          status: 'OFFLINE',
          reading: 'Awaiting live MQTT telemetry',
        })),
      });
    } else {
      set({
        dataMode: 'DEMO',
        cameraConnected: true,
        telemetry: DEMO_TELEMETRY,
        bins: DEMO_BINS,
        sensors: DEMO_SENSORS,
      });
    }
  },

  setBackendUrl: (url) => set({ backendUrl: url }),
  setCameraStreamUrl: (url) => set({ cameraStreamUrl: url }),

  refreshTelemetry: async () => {
    set({ isLoading: true });
    await new Promise((r) => setTimeout(r, 450));
    const { dataMode, telemetry } = get();
    if (dataMode === 'DEMO') {
      set({
        isLoading: false,
        telemetry: {
          ...telemetry,
          lastCommTime: new Date().toISOString(),
        },
      });
    } else {
      set({ isLoading: false });
    }
  },

  sendCommand: async (command, detail) => {
    const cmdId = `CMD-${Math.floor(1000 + Math.random() * 9000)}`;
    const sentAck: CommandAck = {
      id: cmdId,
      command,
      detail,
      status: 'SENT',
      timestamp: new Date().toISOString(),
    };

    set((state) => ({
      commandHistory: [sentAck, ...state.commandHistory.slice(0, 19)],
    }));

    await new Promise((r) => setTimeout(r, 260));
    const { telemetry, dataMode } = get();

    const finalStatus: CommandAck['status'] =
      dataMode === 'LIVE' && !telemetry.online ? 'REJECTED' : 'ACKNOWLEDGED';

    const updatedAck: CommandAck = {
      ...sentAck,
      status: finalStatus,
      detail:
        finalStatus === 'REJECTED'
          ? 'Robot offline — command not acknowledged'
          : detail,
    };

    set((state) => ({
      commandHistory: state.commandHistory.map((c) => (c.id === cmdId ? updatedAck : c)),
    }));

    return updatedAck;
  },

  setRobotMode: async (mode) => {
    const ack = await get().sendCommand('SET_MODE', `Switch to ${mode}`);
    if (ack.status === 'ACKNOWLEDGED') {
      set((state) => ({
        telemetry: {
          ...state.telemetry,
          mode,
          lastCommTime: new Date().toISOString(),
        },
      }));
    }
  },

  triggerEmergencyStop: async () => {
    const cmdId = `ESTOP-${Date.now().toString().slice(-4)}`;
    const estopAlert: RobotAlert = {
      id: `ALT-${Date.now().toString().slice(-4)}`,
      type: 'EMERGENCY_STOP',
      severity: 'CRITICAL',
      title: 'Emergency Stop Activated',
      description: 'All drive motors halted and chute servos locked by operator command.',
      timestamp: new Date().toISOString(),
      acknowledged: false,
      resolved: false,
      actionLabel: 'Reset Interlock',
    };

    set((state) => ({
      telemetry: {
        ...state.telemetry,
        mode: 'EMERGENCY_STOP',
        location: state.telemetry.location
          ? { ...state.telemetry.location, speedMps: 0 }
          : null,
        mission: state.telemetry.mission
          ? { ...state.telemetry.mission, status: 'INTERRUPTED' }
          : null,
      },
      alerts: [estopAlert, ...state.alerts],
      commandHistory: [
        {
          id: cmdId,
          command: 'EMERGENCY_STOP',
          detail: 'Motors halted • Chutes locked',
          status: 'ACKNOWLEDGED',
          timestamp: new Date().toISOString(),
        },
        ...state.commandHistory.slice(0, 19),
      ],
    }));
  },

  clearEmergencyStop: async () => {
    await get().sendCommand('CLEAR_ESTOP', 'Safety interlock reset → IDLE');
    set((state) => ({
      telemetry: {
        ...state.telemetry,
        mode: 'IDLE',
      },
    }));
  },

  selectDestination: async (point) => {
    const ack = await get().sendCommand('SET_DESTINATION', point.name);
    if (ack.status === 'ACKNOWLEDGED') {
      set((state) => ({
        telemetry: {
          ...state.telemetry,
          mission: {
            id: `MSN-${Math.floor(205 + Math.random() * 90)}`,
            name: `Navigate to ${point.name}`,
            targetWard: `${point.name} (${point.ward})`,
            progressPct: 10,
            waypointsCompleted: 0,
            waypointsTotal: 4,
            etaMinutes: 4,
            status: 'ACTIVE',
          },
        },
      }));
    }
  },

  simulateDemoScan: async (presetCategory) => {
    await new Promise((r) => setTimeout(r, 400));
    const samples: { item: string; cat: WasteCategoryId; conf: number }[] = [
      { item: 'Blood-Soiled Dressing & Cotton', cat: 'YELLOW', conf: 0.93 },
      { item: 'Contaminated Exam Gloves & Tubing', cat: 'RED', conf: 0.89 },
      { item: 'Disposable Syringe & Needle', cat: 'WHITE', conf: 0.72 },
      { item: 'Discarded Glass Medicine Vial', cat: 'BLUE', conf: 0.86 },
    ];
    const picked = presetCategory
      ? samples.find((s) => s.cat === presetCategory) ?? samples[0]
      : samples[Math.floor(Math.random() * samples.length)];

    const needsReview = picked.conf < CONFIDENCE_AUTO_THRESHOLD || picked.cat === 'WHITE';
    const newDet: DetectionEvent = {
      id: `DET-${Math.floor(1000 + Math.random() * 9000)}`,
      itemName: picked.item,
      suggestedCategory: picked.cat,
      finalCategory: picked.cat,
      confidence: picked.conf,
      timestamp: new Date().toISOString(),
      status: needsReview ? 'PENDING_REVIEW' : 'APPROVED',
      ruleValidationNote: needsReview
        ? 'Safety Rule: Held for operator verification (Sharps or Confidence < 78%).'
        : `Validated: Confidence ${Math.round(picked.conf * 100)}% ≥ 78% threshold.`,
      boundingBox: {
        xPct: 22 + Math.floor(Math.random() * 12),
        yPct: 20 + Math.floor(Math.random() * 12),
        widthPct: 48,
        heightPct: 44,
      },
      source: 'ESP32_CAM',
    };

    set((state) => ({
      detections: [newDet, ...state.detections.slice(0, 14)],
    }));

    return newDet;
  },

  approveDetection: (id) => {
    set((state) => {
      const target = state.detections.find((d) => d.id === id);
      const newLog: WasteLogRecord | null = target
        ? {
            id: `COL-${Math.floor(2602 + Math.random() * 900)}`,
            category: target.finalCategory,
            weightKg: +(0.4 + Math.random() * 1.8).toFixed(2),
            timestamp: new Date().toISOString(),
            location: state.telemetry.location?.indoorZone ?? 'Ward Facility',
            confidence: target.confidence,
            status: 'VERIFIED',
            handler: 'Operator Approved',
          }
        : null;

      return {
        detections: state.detections.map((d) =>
          d.id === id
            ? { ...d, status: 'APPROVED', ruleValidationNote: 'Approved by operator — chute actuated.' }
            : d
        ),
        wasteLogs: newLog ? [newLog, ...state.wasteLogs] : state.wasteLogs,
      };
    });
  },

  overrideDetection: (id, category) => {
    set((state) => ({
      detections: state.detections.map((d) =>
        d.id === id
          ? {
              ...d,
              finalCategory: category,
              status: 'OVERRIDDEN',
              ruleValidationNote: `Manually overridden to ${category} by operator.`,
            }
          : d
      ),
    }));
  },

  acknowledgeAlert: (id) => {
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)),
    }));
  },

  resolveAlert: (id) => {
    set((state) => ({
      alerts: state.alerts.map((a) =>
        a.id === id ? { ...a, acknowledged: true, resolved: true } : a
      ),
    }));
  },
}));

