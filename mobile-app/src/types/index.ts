import { WasteCategoryId } from '../constants/wasteCategories';

export type AppDataMode = 'DEMO' | 'LIVE';

export type RobotOperatingMode =
  | 'AUTO'
  | 'MANUAL'
  | 'IDLE'
  | 'RETURNING'
  | 'EMERGENCY_STOP';

export interface RobotCoordinate {
  lat: number;
  lng: number;
  accuracyMeters: number | null;
  headingDeg: number;
  speedMps: number;
  indoorZone: string;
  timestamp: string;
}

export interface MissionStatus {
  id: string;
  name: string;
  targetWard: string;
  progressPct: number;
  waypointsCompleted: number;
  waypointsTotal: number;
  etaMinutes: number;
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'INTERRUPTED';
}

export interface BinLevel {
  category: WasteCategoryId;
  fillPct: number;
  weightKg: number;
  maxCapacityKg: number;
  status: 'OK' | 'WARNING' | 'FULL' | 'SENSOR_FAULT';
  lastUpdated: string;
}

export interface SensorReading {
  id: string;
  name: string;
  type: 'ESP32_CAM' | 'ULTRASONIC' | 'LOAD_CELL' | 'GPS' | 'LIDAR';
  status: 'OK' | 'WARN' | 'FAULT' | 'OFFLINE';
  reading: string;
  lastUpdated: string;
}

export interface RobotTelemetry {
  robotId: string;
  robotName: string;
  online: boolean;
  mode: RobotOperatingMode;
  batteryPct: number;
  isCharging: boolean;
  location: RobotCoordinate | null;
  recentPath: { lat: number; lng: number }[];
  mission: MissionStatus | null;
  obstacleDetected: boolean;
  obstacleDistanceCm: number | null;
  collectedTodayKg: number;
  totalWeightKg: number;
  lastCommTime: string;
}

export interface DetectionBoundingBox {
  xPct: number;
  yPct: number;
  widthPct: number;
  heightPct: number;
}

export interface DetectionEvent {
  id: string;
  itemName: string;
  suggestedCategory: WasteCategoryId;
  finalCategory: WasteCategoryId;
  confidence: number;
  timestamp: string;
  status: 'PENDING_REVIEW' | 'APPROVED' | 'OVERRIDDEN' | 'REJECTED';
  ruleValidationNote: string;
  boundingBox: DetectionBoundingBox;
  source: 'ESP32_CAM' | 'EDGE_AI';
}

export interface WasteLogRecord {
  id: string;
  category: WasteCategoryId;
  weightKg: number;
  timestamp: string;
  location: string;
  confidence: number;
  status: 'VERIFIED' | 'MANUAL_OVERRIDE' | 'FLAGGED';
  handler: string;
}

export type AlertType =
  | 'LOW_BATTERY'
  | 'BIN_FULL'
  | 'OBSTACLE'
  | 'ROBOT_OFFLINE'
  | 'CAMERA_DISCONNECTED'
  | 'SENSOR_FAILURE'
  | 'MISSION_INTERRUPTED'
  | 'EMERGENCY_STOP';

export type AlertSeverity = 'CRITICAL' | 'WARNING' | 'INFO' | 'HIGH' | 'MEDIUM';

export interface RobotAlert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  description: string;
  timestamp: string;
  acknowledged: boolean;
  resolved: boolean;
  actionLabel?: string;
}

export type CommandAckStatus = 'SENT' | 'ACKNOWLEDGED' | 'REJECTED' | 'TIMEOUT';

export interface CommandAck {
  id: string;
  command: string;
  detail?: string;
  status: CommandAckStatus;
  timestamp: string;
}

export interface CollectionPoint {
  id: string;
  name: string;
  ward: string;
  lat: number;
  lng: number;
  binSummary: string;
  priority: 'HIGH' | 'NORMAL';
}

// ─── Legacy Compatibility Types (used by archived screens) ───────────────────
export type BinCategory = WasteCategoryId;
export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface AuthUser {
  id: string;
  username: string;
  role: 'ADMIN' | 'SUPERVISOR' | 'HANDLER' | 'AUDITOR';
  name: string;
  email?: string;
  token: string;
}

export interface Bin {
  id: string;
  wardId: string;
  wardName: string;
  category: BinCategory;
  fillPercent: number;
  weightKg: number;
  status: 'OK' | 'FULL' | 'MAINTENANCE';
  lastEmptied: string | null;
  location: string;
  updatedAt: string;
}

export interface Vehicle {
  id: string;
  name: string;
  batteryPercent: number;
  mode: RobotOperatingMode;
  sensorHealth: 'OK' | 'DEGRADED' | 'FAULT';
  location: { lat: number; lng: number; speed: number; heading: number; timestamp: string } | null;
  trail: { lat: number; lng: number; speed: number; heading: number; timestamp: string }[];
  online: boolean;
  updatedAt: string;
}

export interface CollectionTask {
  id: string;
  wardId: string;
  wardName: string;
  vehicleId: string | null;
  vehicleName: string | null;
  assignedTo: string | null;
  status: TaskStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface WasteRecord {
  id: string;
  category: BinCategory;
  weightKg: number;
  sourceWard: string;
  destination: string;
  handlerName: string;
  manifestId: string | null;
  createdAt: string;
}

export interface Alert {
  id: string;
  message: string;
  severity: AlertSeverity;
  source: string;
  status: 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED';
  createdAt: string;
  acknowledgedAt: string | null;
  resolvedAt: string | null;
}

export interface AuditLog {
  id: string;
  action: string;
  userId: string;
  userName: string;
  resource: string;
  resourceId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface Device {
  id: string;
  name: string;
  type: 'ESP32_CAM' | 'ULTRASONIC' | 'LOAD_CELL' | 'GPS' | 'RFID';
  online: boolean;
  lastSeen: string;
  batteryPercent: number | null;
  metadata?: Record<string, unknown>;
}

export interface DashboardKPIs {
  collectedTodayKg: number;
  binsNearFullCount: number;
  activeVehiclesCount: number;
  aiAccuracyPercent: number;
  openAlertsCount: number;
}

export interface ActivityEvent {
  id: string;
  type: string;
  message: string;
  timestamp: string;
  severity?: AlertSeverity;
}
