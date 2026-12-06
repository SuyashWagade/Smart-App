export const theme = {
  colors: {
    background: '#0B1220',
    surface: '#111C2E',
    elevated: '#172438',
    border: '#25364D',

    primary: '#22D3EE',
    primaryDark: '#0891B2',
    secondary: '#3B82F6',

    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',

    success: '#34D399',
    warning: '#FBBF24',
    danger: '#F87171',

    // Biomedical waste categories
    wasteYellow: '#FACC15',
    wasteRed: '#EF4444',
    wasteWhite: '#F8FAFC',
    wasteBlue: '#3B82F6',

    overlay: 'rgba(0,0,0,0.45)',
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },

  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    full: 999,
  },

  typography: {
    screenTitle: 24,
    sectionTitle: 18,
    cardTitle: 16,
    body: 14,
    caption: 12,
    sensorValue: 26,
  },
} as const;

export type AppTheme = typeof theme;

