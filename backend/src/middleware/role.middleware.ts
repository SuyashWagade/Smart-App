import { Response, NextFunction } from 'express';
import { ROLE_HIERARCHY, Role } from '../config/config';
import { AuthRequest, errorResponse } from '../types';

export function requireRole(...roles: Role[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json(errorResponse('Unauthorized'));
      return;
    }

    const userLevel = ROLE_HIERARCHY[req.user.role] || 0;
    const requiredLevel = Math.min(...roles.map((r) => ROLE_HIERARCHY[r] || 999));

    if (userLevel < requiredLevel) {
      res.status(403).json(errorResponse('Insufficient permissions'));
      return;
    }

    next();
  };
}

export function requireExactRole(...roles: Role[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json(errorResponse('Unauthorized'));
      return;
    }

    if (!roles.includes(req.user.role as Role)) {
      res.status(403).json(errorResponse('Insufficient permissions'));
      return;
    }

    next();
  };
}

// Admin-only shorthand
export const requireAdmin = requireRole('Admin' as Role);

// Admin or Supervisor
export const requireSupervisor = requireRole('Supervisor' as Role);

