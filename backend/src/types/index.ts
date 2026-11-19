import { Request } from 'express';
import { Role } from '../config/config';

export interface AuthPayload {
  userId: string;
  username: string;
  role: Role;
  iat?: number;
  exp?: number;
}

export interface AuthRequest extends Request {
  user?: AuthPayload;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    [key: string]: unknown;
  };
}

export function successResponse<T>(data: T, meta?: ApiResponse['meta']): ApiResponse<T> {
  return { success: true, data, ...(meta ? { meta } : {}) };
}

export function errorResponse(error: string): ApiResponse {
  return { success: false, error };
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
}

export function getPagination(query: PaginationQuery): { skip: number; take: number; page: number; limit: number } {
  const page = Math.max(1, parseInt(query.page || '1', 10));
  const limit = Math.min(100, Math.max(1, parseInt(query.limit || '20', 10)));
  return { skip: (page - 1) * limit, take: limit, page, limit };
}

// MQTT payload types
export interface SensorPayload {
  deviceId: string;
  fillLevel?: number;
  weight?: number;
  temperature?: number;
  batteryLevel?: number;
  timestamp?: string;
}

export interface GPSPayload {
  deviceId: string;
  lat: number;
  lng: number;
  speed?: number;
  heading?: number;
  timestamp?: string;
}

export interface StatusPayload {
  deviceId: string;
  status: string;
  batteryLevel?: number;
  firmwareVer?: string;
  timestamp?: string;
}

export interface DetectionPayload {
  vehicleId: string;
  binId?: string;
  wasteClass: string;
  confidence: number;
  expectedClass?: string;
  imageUrl?: string;
  timestamp?: string;
}

