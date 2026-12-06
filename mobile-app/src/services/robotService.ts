import api, { setBaseURL } from './api';
import { initSocket, disconnectSocket } from './socketService';
import { RobotTelemetry, WasteLogRecord, RobotAlert } from '../types';

export const MQTT_TOPICS = {
  TELEMETRY: 'medwaste/robot/+/telemetry',
  COMMANDS: 'medwaste/robot/+/commands',
  DETECTIONS: 'medwaste/cam/detections',
  ALERTS: 'medwaste/robot/+/alerts',
} as const;

export const robotService = {
  configureBackend(url: string) {
    setBaseURL(url);
  },

  connectRealtime(token: string, onTelemetry?: (data: Partial<RobotTelemetry>) => void) {
    const sock = initSocket(token);
    if (onTelemetry) {
      sock.on('telemetry:update', onTelemetry);
    }
    return sock;
  },

  disconnectRealtime() {
    disconnectSocket();
  },

  async fetchLiveTelemetry(robotId: string): Promise<RobotTelemetry | null> {
    try {
      const res = await api.get<{ data: RobotTelemetry }>(`/robots/${robotId}/telemetry`);
      return res.data.data;
    } catch {
      return null;
    }
  },

  async fetchWasteLogs(): Promise<WasteLogRecord[] | null> {
    try {
      const res = await api.get<{ data: WasteLogRecord[] }>('/waste-records');
      return res.data.data;
    } catch {
      return null;
    }
  },

  async fetchAlerts(): Promise<RobotAlert[] | null> {
    try {
      const res = await api.get<{ data: RobotAlert[] }>('/alerts');
      return res.data.data;
    } catch {
      return null;
    }
  },

  async dispatchCommand(robotId: string, command: string, payload?: Record<string, unknown>) {
    return api.post(`/robots/${robotId}/command`, { command, payload });
  },
};

