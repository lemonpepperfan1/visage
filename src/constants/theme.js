export const colors = {
  background: '#0A0A0A',
  surface: '#0F0F14',
  surface2: '#1A1A24',
  surface3: '#242433',
  roseGold: '#B76E79',
  roseGoldLight: '#D4939E',
  roseGoldDark: '#8A4D58',
  roseGoldGlow: 'rgba(183, 110, 121, 0.3)',
  cream: '#F5F0EB',
  creamMuted: '#C8BFB8',
  muted: '#6B6B7B',
  mutedLight: '#9B9BAB',
  border: '#2A2A3A',
  borderLight: '#3A3A4A',
  error: '#E05C6B',
  success: '#4ECDC4',
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(0,0,0,0.7)',
  overlayDark: 'rgba(0,0,0,0.85)',
};

export const typography = {
  // Headings
  hero: {
    fontSize: 48,
    fontWeight: '700',
    letterSpacing: -1.5,
    color: colors.cream,
  },
  h1: {
    fontSize: 36,
    fontWeight: '700',
    letterSpacing: -1,
    color: colors.cream,
  },
  h2: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: colors.cream,
  },
  h3: {
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.3,
    color: colors.cream,
  },
  h4: {
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.2,
    color: colors.cream,
  },
  // Body
  body: {
    fontSize: 16,
    fontWeight: '400',
    color: colors.creamMuted,
    lineHeight: 24,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: '400',
    color: colors.creamMuted,
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.muted,
    letterSpacing: 0.2,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  button: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const shadows = {
  glow: {
    shadowColor: colors.roseGold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  soft: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  heavy: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 12,
  },
};

export const glassmorphism = {
  backgroundColor: 'rgba(255, 255, 255, 0.04)',
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.08)',
};
