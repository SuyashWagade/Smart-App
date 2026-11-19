export const ROLES = {
  ADMIN: 'ADMIN',
  SUPERVISOR: 'SUPERVISOR',
  HANDLER: 'HANDLER',
  AUDITOR: 'AUDITOR',
} as const;

export type Role = keyof typeof ROLES;

export const ROLE_SCREENS: Record<Role, string[]> = {
  ADMIN: [
    'Dashboard', 'Monitor', 'AISegregation', 'Map',
    'CollectionTasks', 'BinManagement', 'RobotControl',
    'Analytics', 'Reports', 'WasteRecords',
    'Alerts', 'Users', 'Devices', 'Settings', 'About',
  ],
  SUPERVISOR: [
    'Dashboard', 'Monitor', 'AISegregation', 'Map',
    'CollectionTasks', 'BinManagement', 'RobotControl',
    'Analytics', 'Reports', 'WasteRecords',
    'Alerts', 'Devices', 'Settings', 'About',
  ],
  HANDLER: [
    'Dashboard', 'Monitor', 'AISegregation', 'Map',
    'CollectionTasks', 'BinManagement', 'RobotControl',
    'Alerts', 'Settings', 'About',
  ],
  AUDITOR: [
    'Dashboard', 'Analytics', 'Reports', 'WasteRecords', 'About',
  ],
};

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Administrator',
  SUPERVISOR: 'Supervisor',
  HANDLER: 'Handler',
  AUDITOR: 'Auditor',
};

export const ROLE_COLORS: Record<Role, string> = {
  ADMIN: '#8B5CF6',
  SUPERVISOR: '#3B82F6',
  HANDLER: '#10B981',
  AUDITOR: '#F59E0B',
};
