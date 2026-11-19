import { format, formatDistanceToNow, parseISO } from 'date-fns';

export const formatWeight = (kg: number): string =>
  kg >= 1 ? `${kg.toFixed(1)} kg` : `${(kg * 1000).toFixed(0)} g`;

export const formatPercent = (pct: number): string => `${Math.round(pct)}%`;

export const formatDate = (iso: string): string => {
  try {
    return format(parseISO(iso), 'dd MMM yyyy');
  } catch {
    return iso;
  }
};

export const formatDateTime = (iso: string): string => {
  try {
    return format(parseISO(iso), 'dd MMM yyyy, HH:mm');
  } catch {
    return iso;
  }
};

export const formatRelative = (iso: string): string => {
  try {
    return formatDistanceToNow(parseISO(iso), { addSuffix: true });
  } catch {
    return iso;
  }
};

export const formatSpeed = (mps: number): string =>
  `${(mps * 3.6).toFixed(1)} km/h`;
