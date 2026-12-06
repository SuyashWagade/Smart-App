import { theme } from '../theme';

export type WasteCategoryId = 'YELLOW' | 'RED' | 'WHITE' | 'BLUE';

export interface WasteCategoryConfig {
  id: WasteCategoryId;
  name: string;
  shortLabel: string;
  color: string;
  textOnColor: string;
  bgTint: string;
  borderColor: string;
  cpcbRule: string;
  treatment: string;
  chuteAngle: number;
  requiresExtraValidation: boolean;
}

export const WASTE_CATEGORIES: Record<WasteCategoryId, WasteCategoryConfig> = {
  YELLOW: {
    id: 'YELLOW',
    name: 'Infectious & Anatomical',
    shortLabel: 'Yellow',
    color: theme.colors.wasteYellow,
    textOnColor: '#0B1220',
    bgTint: 'rgba(250, 204, 21, 0.14)',
    borderColor: 'rgba(250, 204, 21, 0.45)',
    cpcbRule: 'CPCB BMW 2016 — Cat. 1 (Infectious / Anatomical / Cytotoxic)',
    treatment: 'High-temperature incineration (>1050°C) or plasma pyrolysis',
    chuteAngle: 0,
    requiresExtraValidation: false,
  },
  RED: {
    id: 'RED',
    name: 'Contaminated Plastics',
    shortLabel: 'Red',
    color: theme.colors.wasteRed,
    textOnColor: '#FFFFFF',
    bgTint: 'rgba(239, 68, 68, 0.14)',
    borderColor: 'rgba(239, 68, 68, 0.45)',
    cpcbRule: 'CPCB BMW 2016 — Cat. 2 (Recyclable Contaminated Plastics)',
    treatment: 'Autoclaving / microwaving followed by shredding',
    chuteAngle: 90,
    requiresExtraValidation: false,
  },
  WHITE: {
    id: 'WHITE',
    name: 'Sharps & Needles',
    shortLabel: 'White',
    color: theme.colors.wasteWhite,
    textOnColor: '#0B1220',
    bgTint: 'rgba(248, 250, 252, 0.12)',
    borderColor: 'rgba(248, 250, 252, 0.45)',
    cpcbRule: 'CPCB BMW 2016 — Cat. 3 (Waste Sharps including Metals)',
    treatment: 'Autoclave / dry heat sterilization + puncture-proof encapsulation',
    chuteAngle: 180,
    requiresExtraValidation: true,
  },
  BLUE: {
    id: 'BLUE',
    name: 'Glassware & Pharma',
    shortLabel: 'Blue',
    color: theme.colors.wasteBlue,
    textOnColor: '#FFFFFF',
    bgTint: 'rgba(59, 130, 246, 0.14)',
    borderColor: 'rgba(59, 130, 246, 0.45)',
    cpcbRule: 'CPCB BMW 2016 — Cat. 4 (Glassware & Metallic Implants)',
    treatment: 'Chemical disinfection (1% NaOCl) / autoclaving & recycling',
    chuteAngle: 270,
    requiresExtraValidation: false,
  },
};

export const WASTE_CATEGORY_LIST: WasteCategoryConfig[] = [
  WASTE_CATEGORIES.YELLOW,
  WASTE_CATEGORIES.RED,
  WASTE_CATEGORIES.WHITE,
  WASTE_CATEGORIES.BLUE,
];

export const CONFIDENCE_AUTO_THRESHOLD = 0.78;

