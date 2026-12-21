/**
 * Centralized Facebook-inspired design tokens for StudyFlow.
 * Keeps colors, spacing, border radii, and elevation shadows consistent across screens.
 */

export const COLORS = {
  // Core Facebook brand blues
  fbBlue: '#1877F2',
  fbBlueDark: '#166FE5',
  fbBlueDeep: '#0D5BD9',
  fbBlueSoft: '#E7F3FF',
  fbBlueBorder: '#BBD7FB',

  // Facebook light UI surfaces & backgrounds
  canvas: '#F0F2F5', // Classic Facebook feed background
  surface: '#FFFFFF', // Elevated white cards, header, tab bar
  inputBg: '#F0F2F5', // Rounded search & form field fill
  divider: '#DADDE1',
  border: '#E4E6EB',
  iconCircleBg: '#E4E6EB',

  // Typography colors
  textPrimary: '#050505',
  textSecondary: '#65676B',
  textMuted: '#8A8D91',
  textOnBlue: '#FFFFFF',

  // Semantic colors matching Facebook UI conventions
  success: '#42B72A', // Facebook classic action green
  successDark: '#2E8B22',
  successSoft: '#E6F4EA',
  warning: '#F7B928',
  warningSoft: '#FFF7E0',
  danger: '#FA383E', // Facebook notification/error red
  dangerSoft: '#FFEBEE',
  infoPurple: '#6A5ACD',
  infoPurpleSoft: '#EFEBFD',
};

export const SUBJECT_COLORS = [
  '#1877F2', // Facebook Blue
  '#42B72A', // Facebook Green
  '#F5533D', // Coral Red
  '#8B5CF6', // Violet
  '#F7B928', // Amber
  '#00A3BF', // Teal
];

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};

export const SHADOWS = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  floating: {
    shadowColor: '#1877F2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
};
