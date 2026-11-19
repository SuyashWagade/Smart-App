import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '8000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',

  jwt: {
    secret: process.env.JWT_SECRET || 'medwaste_dev_secret_2026',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'medwaste_refresh_secret_2026',
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  mqtt: {
    brokerUrl: process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883',
    clientId: process.env.MQTT_CLIENT_ID || `medwaste-backend-${Date.now()}`,
    username: process.env.MQTT_USERNAME,
    password: process.env.MQTT_PASSWORD,
    reconnectPeriod: 5000,
    connectTimeout: 10000,
  },

  firebase: {
    serviceAccountPath: process.env.FIREBASE_SERVICE_ACCOUNT_PATH || '',
  },

  thresholds: {
    binFullPct: parseFloat(process.env.THRESHOLD_BIN_FULL_PCT || '80'),
    lowBatteryPct: parseFloat(process.env.THRESHOLD_LOW_BATTERY_PCT || '20'),
    deviceOfflineMin: parseInt(process.env.THRESHOLD_DEVICE_OFFLINE_MIN || '5', 10),
    detectionConfidence: parseFloat(process.env.THRESHOLD_DETECTION_CONFIDENCE || '0.8'),
  },

  cors: {
    origins: (process.env.CORS_ORIGIN || 'http://localhost:3000,http://localhost:5173')
      .split(',')
      .map((o) => o.trim()),
  },

  logLevel: process.env.LOG_LEVEL || 'info',
};

export const ROLES = {
  ADMIN: 'Admin',
  SUPERVISOR: 'Supervisor',
  HANDLER: 'Handler',
  AUDITOR: 'Auditor',
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ROLE_HIERARCHY: Record<string, number> = {
  Admin: 4,
  Supervisor: 3,
  Handler: 2,
  Auditor: 1,
};

export const WASTE_CATEGORIES = ['Yellow', 'Red', 'White', 'Blue'] as const;
export type WasteCategory = (typeof WASTE_CATEGORIES)[number];

export const MQTT_TOPICS = {
  SENSOR: 'devices/+/sensors',
  GPS: 'devices/+/gps',
  STATUS: 'devices/+/status',
  AI_DETECT: 'ai/+/detect',
  COMMANDS: (deviceId: string) => `commands/${deviceId}`,
};

