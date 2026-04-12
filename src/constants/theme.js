export const colors = {
  // Base
  bg: '#000000',
  surface: '#0D0D0D',
  surface2: '#111827',
  surface3: '#1A1A2E',

  // Primary
  purple: '#8B5CF6',
  purpleLight: '#A78BFA',
  purpleDark: '#7C3AED',
  purpleGlow: 'rgba(139, 92, 246, 0.3)',
  purpleGlowStrong: 'rgba(139, 92, 246, 0.5)',

  // Accent
  pink: '#EC4899',
  pinkLight: '#F472B6',
  lime: '#BAFF39',
  limeGlow: 'rgba(186, 255, 57, 0.25)',

  // Gradients (as arrays for LinearGradient)
  gradientPurplePink: ['#8B5CF6', '#EC4899'],
  gradientPurplePinkLight: ['#A78BFA', '#F472B6'],
  gradientPurplePinkDark: ['#7C3AED', '#BE185D'],
  gradientBlack: ['#000000', '#0D0D0D'],

  // Text
  white: '#FFFFFF',
  textMuted: 'rgba(255,255,255,0.5)',
  textFaint: 'rgba(255,255,255,0.25)',

  // Glass
  glass: 'rgba(255,255,255,0.05)',
  glassBorder: 'rgba(255,255,255,0.10)',
  glassBorderStrong: 'rgba(255,255,255,0.15)',

  // Util
  black: '#000000',
  error: '#EF4444',
  success: '#22C55E',
  border: 'rgba(255,255,255,0.08)',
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
  xl: 20,
  xxl: 28,
  full: 9999,
};

export const typography = {
  hero: {
    fontSize: 52,
    fontWeight: '800',
    letterSpacing: -2,
    color: '#FFFFFF',
    lineHeight: 56,
  },
  h1: {
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: -1.5,
    color: '#FFFFFF',
    lineHeight: 44,
  },
  h2: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -1,
    color: '#FFFFFF',
    lineHeight: 34,
  },
  h3: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: '#FFFFFF',
  },
  h4: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: '#FFFFFF',
  },
  body: {
    fontSize: 16,
    fontWeight: '400',
    color: 'rgba(255,255,255,0.6)',
    lineHeight: 24,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: '400',
    color: 'rgba(255,255,255,0.5)',
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 0.2,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.4)',
  },
  button: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
    color: '#FFFFFF',
  },
};

export const shadows = {
  purpleGlow: {
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 10,
  },
  pinkGlow: {
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  limeGlow: {
    shadowColor: '#BAFF39',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  soft: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const glass = {
  backgroundColor: 'rgba(255,255,255,0.05)',
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.10)',
  borderRadius: 20,
};
