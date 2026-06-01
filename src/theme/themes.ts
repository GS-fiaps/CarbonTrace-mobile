import { Platform, TextStyle, ViewStyle } from 'react-native';

// ─────────────────────────────────────────────
//  PALETA DE CORES
// ─────────────────────────────────────────────

export const palette = {
  // Verdes (identidade CarbonTrace)
  green900: '#1b4332',
  green800: '#2d6a4f',
  green700: '#40916c',
  green600: '#52b788',
  green500: '#74c69d',
  green400: '#95d5b2',
  green300: '#b7e4c7',
  green200: '#d8f3dc',
  green100: '#f0f7f4',
  green50:  '#f8fffe',

  // Neutros
  gray900: '#111827',
  gray800: '#1f2937',
  gray700: '#374151',
  gray600: '#4b5563',
  gray500: '#6b7280',
  gray400: '#9ca3af',
  gray300: '#d1d5db',
  gray200: '#e5e7eb',
  gray100: '#f3f4f6',
  gray50:  '#f9fafb',

  // Semânticos
  red700:    '#b91c1c',
  red600:    '#c1121f',
  red500:    '#e63946',
  red100:    '#fee2e2',

  orange600: '#ea580c',
  orange500: '#f4a261',
  orange100: '#ffedd5',

  yellow500: '#eab308',
  yellow100: '#fef9c3',

  white:       '#ffffff',
  black:       '#000000',
  transparent: 'transparent',
} as const;

// ─────────────────────────────────────────────
//  CORES SEMÂNTICAS
// ─────────────────────────────────────────────

export const colors = {
  primary:          palette.green800,
  primaryDark:      palette.green900,
  primaryLight:     palette.green700,
  accent:           palette.green600,
  accentLight:      palette.green300,

  background:       palette.green100,
  surface:          palette.white,
  surfaceAlt:       palette.green50,

  textPrimary:      palette.green900,
  textSecondary:    palette.green700,
  textMuted:        palette.green400,
  textOnDark:       palette.white,

  border:           palette.green200,
  borderFocus:      palette.green600,

  success:          palette.green600,
  successBg:        palette.green200,
  warning:          palette.orange500,
  warningBg:        palette.orange100,
  danger:           palette.red600,
  dangerLight:      palette.red500,
  dangerBg:         palette.red100,
  info:             palette.green700,

  nivelBaixo:       palette.green600,
  nivelMedio:       palette.orange500,
  nivelAlto:        palette.orange600,
  nivelCritico:     palette.red600,

  statusNormal:     palette.green600,
  statusAtencao:    palette.orange500,
  statusCritico:    palette.orange600,
  statusEmergencia: palette.red600,
} as const;

export const nivelColorMap: Record<string, string> = {
  BAIXO:   colors.nivelBaixo,
  MEDIO:   colors.nivelMedio,
  ALTO:    colors.nivelAlto,
  CRITICO: colors.nivelCritico,
};

export const statusColorMap: Record<string, string> = {
  NORMAL:     colors.statusNormal,
  ATENCAO:    colors.statusAtencao,
  CRITICO:    colors.statusCritico,
  EMERGENCIA: colors.statusEmergencia,
};

// ─────────────────────────────────────────────
//  TIPOGRAFIA
// ─────────────────────────────────────────────

export const fontSizes = {
  xs:    11,
  sm:    13,
  md:    15,
  lg:    17,
  xl:    20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 32,
} as const;

// fontWeight 
export const fontWeights: Record<string, TextStyle['fontWeight']> = {
  regular:   '400',
  medium:    '500',
  semibold:  '600',
  bold:      '700',
  extrabold: '800',
};

export const typography = {
  display: {
    fontSize:   fontSizes['4xl'],
    fontWeight: '800' as TextStyle['fontWeight'],
    color:      colors.textPrimary,
    lineHeight: fontSizes['4xl'] * 1.2,
  } as TextStyle,

  h1: {
    fontSize:   fontSizes['3xl'],
    fontWeight: '800' as TextStyle['fontWeight'],
    color:      colors.textPrimary,
    lineHeight: fontSizes['3xl'] * 1.2,
  } as TextStyle,

  h2: {
    fontSize:   fontSizes['2xl'],
    fontWeight: '700' as TextStyle['fontWeight'],
    color:      colors.textPrimary,
    lineHeight: fontSizes['2xl'] * 1.2,
  } as TextStyle,

  h3: {
    fontSize:   fontSizes.xl,
    fontWeight: '700' as TextStyle['fontWeight'],
    color:      colors.textPrimary,
  } as TextStyle,

  h4: {
    fontSize:   fontSizes.lg,
    fontWeight: '600' as TextStyle['fontWeight'],
    color:      colors.textPrimary,
  } as TextStyle,

  body: {
    fontSize:   fontSizes.md,
    fontWeight: '400' as TextStyle['fontWeight'],
    color:      colors.textPrimary,
    lineHeight: fontSizes.md * 1.5,
  } as TextStyle,

  bodySmall: {
    fontSize:   fontSizes.sm,
    fontWeight: '400' as TextStyle['fontWeight'],
    color:      colors.textSecondary,
    lineHeight: fontSizes.sm * 1.5,
  } as TextStyle,

  caption: {
    fontSize:      fontSizes.xs,
    fontWeight:    '500' as TextStyle['fontWeight'],
    color:         colors.textMuted,
    letterSpacing: 0.4,
  } as TextStyle,

  label: {
    fontSize:   fontSizes.sm,
    fontWeight: '700' as TextStyle['fontWeight'],
    color:      colors.textPrimary,
  } as TextStyle,

  overline: {
    fontSize:      fontSizes.xs,
    fontWeight:    '700' as TextStyle['fontWeight'],
    color:         colors.textSecondary,
    letterSpacing: 1,
    textTransform: 'uppercase' as const,
  } as TextStyle,

  buttonLg: {
    fontSize:      fontSizes.lg,
    fontWeight:    '800' as TextStyle['fontWeight'],
    letterSpacing: 0.5,
    color:         colors.textOnDark,
  } as TextStyle,

  button: {
    fontSize:   fontSizes.md,
    fontWeight: '700' as TextStyle['fontWeight'],
    color:      colors.textOnDark,
  } as TextStyle,
} as const;

// ─────────────────────────────────────────────
//  ESPAÇAMENTO
// ─────────────────────────────────────────────

export const space = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
} as const;

// ─────────────────────────────────────────────
//  BORDAS
// ─────────────────────────────────────────────

export const radius = {
  none:  0,
  xs:    4,
  sm:    8,
  md:    12,
  lg:    16,
  xl:    20,
  '2xl': 28,
  '3xl': 32,
  full:  9999,
} as const;

// ─────────────────────────────────────────────
//  SOMBRAS
// ─────────────────────────────────────────────

const makeShadow = (
  height: number,
  opacity: number,
  radius: number,
  elevation: number,
  color: string = palette.black
): ViewStyle =>
  Platform.select({
    ios: {
      shadowColor:   color,
      shadowOffset:  { width: 0, height },
      shadowOpacity: opacity,
      shadowRadius:  radius,
    },
    android: {
      elevation,
    },
    default: {
      elevation,
    },
  }) as ViewStyle;

export const shadows = {
  none: {} as ViewStyle,
  xs:      makeShadow(1,  0.06, 2,  1),
  sm:      makeShadow(1,  0.10, 4,  2),
  md:      makeShadow(2,  0.12, 8,  4),
  lg:      makeShadow(4,  0.16, 16, 8),
  xl:      makeShadow(8,  0.20, 24, 12),
  primary: makeShadow(4,  0.35, 8,  5, colors.primary),
} as const;

// ─────────────────────────────────────────────
//  LAYOUT
// ─────────────────────────────────────────────

export const layout = {
  screenPaddingH:  space.md,
  screenPaddingV:  space.md,
  cardPadding:     space.md,
  headerHeight:    Platform.OS === 'ios' ? 88 : 64,
  tabBarHeight:    Platform.OS === 'ios' ? 82 : 60,
  inputHeight:     50,
  buttonHeightLg:  52,
  buttonHeightMd:  44,
  buttonHeightSm:  36,
  iconSizeSm:      16,
  iconSizeMd:      22,
  iconSizeLg:      28,
} as const;