import { Role, ROLE_SCREENS } from '../constants/roles';

export const canAccess = (role: Role, screen: string): boolean => {
  return ROLE_SCREENS[role]?.includes(screen) ?? false;
};

export const filterNavItems = <T extends { name: string }>(
  items: T[],
  role: Role,
): T[] => items.filter((item) => canAccess(role, item.name));
