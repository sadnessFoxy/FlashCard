// Design tokens from the FlashCard design canvas: warm paper background, deep teal accent.
export const colors = {
  primary: "#0F5F73",
  primaryPressed: "#0B3F4D",
  primarySoft: "#DCEBEE",
  primaryLight: "#8DBFCB",
  onPrimary: "#ffffff",
  text: "#17212B",
  textMuted: "#5B6671",
  textLabel: "#3A4651",
  border: "#E8E4DB",
  inputBorder: "#8B949C",
  surface: "#ffffff",
  surfaceMuted: "#ECE9E2",
  surfaceSubtle: "#F1EEE7",
  background: "#F6F4EF",
  danger: "#A12B2B",
  dangerBg: "#FBE4E4",
  dangerBorder: "#D9A3A3",
  success: "#1F6B45",
  successBg: "#E0F1E7",
  warning: "#7A5200",
  warningBg: "#FBEBC4",
  due: "#B03E1B",
  dueBg: "#FBE6DD",
  neutralText: "#3F4A55",
  highlight: "#FBEBC4",
  // Admin console sidebar
  navBg: "#0B3F4D",
  navText: "#B9D3DA",
  navMuted: "#9CC1CB",
  rowDivider: "#EFEBE3",
  tableHead: "#FAF8F4",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = { sm: 10, md: 14, lg: 18, pill: 999 } as const;

export const fontSize = {
  xs: 12,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 22,
  xxl: 30,
} as const;

/** Soft card shadow (web and iOS; Android uses elevation). */
export const shadow = {
  shadowColor: "#17212B",
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.05,
  shadowRadius: 10,
  elevation: 1,
} as const;

/** Colour pairs (soft background + strong foreground) for badges and space icons. */
export const tones = {
  primary: { bg: colors.primarySoft, fg: colors.primary },
  success: { bg: colors.successBg, fg: colors.success },
  warning: { bg: colors.warningBg, fg: colors.warning },
  danger: { bg: colors.dangerBg, fg: colors.danger },
  due: { bg: colors.dueBg, fg: colors.due },
  neutral: { bg: colors.surfaceMuted, fg: colors.neutralText },
  amber: { bg: "#F6E7C8", fg: "#8A5A0B" },
  indigo: { bg: "#E1E5F7", fg: "#3D4A9E" },
} as const;

export type Tone = keyof typeof tones;
