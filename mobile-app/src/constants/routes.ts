export const ROUTES = {
  // Auth
  LOGIN: 'Login',
  // Bottom Tabs
  DASHBOARD: 'Dashboard',
  MONITOR: 'Monitor',
  AI_SEGREGATION: 'AISegregation',
  MAP: 'Map',
  // Drawer
  COLLECTION_TASKS: 'CollectionTasks',
  BIN_MANAGEMENT: 'BinManagement',
  ROBOT_CONTROL: 'RobotControl',
  ANALYTICS: 'Analytics',
  REPORTS: 'Reports',
  WASTE_RECORDS: 'WasteRecords',
  ALERTS: 'Alerts',
  USERS: 'Users',
  DEVICES: 'Devices',
  SETTINGS: 'Settings',
  ABOUT: 'About',
} as const;

export type RouteName = typeof ROUTES[keyof typeof ROUTES];
