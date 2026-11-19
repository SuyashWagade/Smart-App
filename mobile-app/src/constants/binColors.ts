// CPCB BMW Rules 2016 — Bin Color Standards
export const BIN_COLORS = {
  YELLOW: {
    code: 'YELLOW',
    hex: '#FCD34D',
    label: 'Infectious Waste',
    cpcbLabel: 'Yellow Bag — Infectious',
    description: 'Used syringes, bloody cotton, contaminated dressings, IV sets, blood bags',
    treatment: 'High-temperature Incineration / Plasma Pyrolysis',
    chuteAngle: 0,
  },
  RED: {
    code: 'RED',
    hex: '#EF4444',
    label: 'Pathological Waste',
    cpcbLabel: 'Red Bag — Pathological',
    description: 'Human tissues, organs, biopsy samples, anatomical waste',
    treatment: 'Autoclaving followed by shredding / Incineration',
    chuteAngle: 90,
  },
  WHITE: {
    code: 'WHITE',
    hex: '#F9FAFB',
    border: '#E5E7EB',
    label: 'Sharps Waste',
    cpcbLabel: 'White Translucent — Sharps',
    description: 'Needles, scalpel blades, lancets, broken glass, IV cannulas',
    treatment: 'Autoclaving / Dry Heat Sterilization + shredding & encapsulation',
    chuteAngle: 180,
  },
  BLUE: {
    code: 'BLUE',
    hex: '#3B82F6',
    label: 'Pharmaceutical Waste',
    cpcbLabel: 'Blue Bag — Pharmaceutical',
    description: 'Expired medicines, vials, ampoules, chemotherapy waste',
    treatment: 'High-temperature incineration (>1200°C) / Encapsulation',
    chuteAngle: 270,
  },
} as const;

export type BinColorCode = keyof typeof BIN_COLORS;

export const getBinColor = (code: string): string => {
  return BIN_COLORS[code as BinColorCode]?.hex ?? '#9CA3AF';
};
