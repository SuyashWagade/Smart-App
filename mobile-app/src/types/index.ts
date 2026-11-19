// ─── Auth ───────────────────────────────────────────────────────────────────
export interface AuthUser {
  id: string;
  username: string;
  role: 'ADMIN' | 'SUPERVISOR' | 'HANDLER' | 'AUDITOR';
  name: string;
  email?: string;
  token: string;
  refreshToken?: string;
}

// ─── Bin ────────────────────────────────────────────────────────────────────
export type BinCategory = 'YELLOW' | 'RED' | 'WHITE' | 'BLUE';
export type BinStatus = 'OK' | 'FULL' | 'MAINTENANCE';

export interface Bin {
  id: string;
  wardId: string;
  wardName: string;
  category: BinCategory;
  fillPercent: number;
  weightKg: number;
  status: BinStatus;
  lastEmptied: string | null;
  location: string;
  updatedAt: string;
}

// ─── Vehicle ────────────────────────────────────────────────────────────────
export type VehicleMode = 'AUTO' | 'MANUAL' | 'IDLE' | 'RETURNING' | 'EMERGENCY_STOP';

export interface VehicleLocation {
  lat: number;
  lng: number;
  speed: number;
  heading: number;
  timestamp: string;
}

export interface Vehicle {
  id: string;
  name: string;
  batteryPercent: number;
  mode: VehicleMode;
  sensorHealth: 'OK' | 'DEGRADED' | 'FAULT';
  location: VehicleLocation | null;
  trail: VehicleLocation[];
  online: boolean;
  updatedAt: string;
}

// ─── Device ─────────────────────────────────────────────────────────────────
export interface Device {
  id: string;
  name: string;
  type: 'ESP32_CAM' | 'ULTRASONIC' | 'LOAD_CELL' | 'GPS' | 'RFID';
  online: boolean;
  lastSeen: string;
  batteryPercent: number | null;
  metadata?: Record<string, unknown>;
}

// ─── Detection ──────────────────────────────────────────────────────────────
export interface Detection {
  id: string;
  vehicleId: string;
  imageUrl: string | null;
  detectedClass: BinCategory;
  confidence: number;
  binColor: BinCategory;
  requiresReview: boolean;
  overrideClass: BinCategory | null;
  approvedAt: string | null;
  createdAt: string;
}

// ─── CollectionTask ─────────────────────────────────────────────────────────
export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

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

// ─── WasteRecord ────────────────────────────────────────────────────────────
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

// ─── Alert ──────────────────────────────────────────────────────────────────
export type AlertSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'INFO';
export type AlertStatus = 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED';

export interface Alert {
  id: string;
  message: string;
  severity: AlertSeverity;
  source: string;
  status: AlertStatus;
  createdAt: string;
  acknowledgedAt: string | null;
  resolvedAt: string | null;
}

// ─── AuditLog ───────────────────────────────────────────────────────────────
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

// ─── Report ─────────────────────────────────────────────────────────────────
export interface Report {
  id: string;
  type: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'CUSTOM';
  generatedAt: string;
  fromDate: string;
  toDate: string;
  ward: string | null;
  fileUrl: string | null;
}

// ─── Analytics ──────────────────────────────────────────────────────────────
export interface AnalyticsSummary {
  totalWeightKg: number;
  byCategory: Record<BinCategory, number>;
  dailyTrend: { date: string; weightKg: number }[];
  byWard: { ward: string; weightKg: number }[];
}

// ─── Dashboard KPIs ─────────────────────────────────────────────────────────
export interface DashboardKPIs {
  collectedTodayKg: number;
  binsNearFullCount: number;
  activeVehiclesCount: number;
  aiAccuracyPercent: number;
  openAlertsCount: number;
}

// ─── Activity ───────────────────────────────────────────────────────────────
export interface ActivityEvent {
  id: string;
  type: string;
  message: string;
  timestamp: string;
  severity?: AlertSeverity;
}

// ─── API Response ────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
}
