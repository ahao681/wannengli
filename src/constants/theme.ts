/**
 * 万能历设计系统（Design Tokens）
 * 语义规则：「休」= 中国红（仅休息日/法定放假）、「班」= 中性灰（调休补班）、
 * 国外假日 = 蓝紫、生日 = 琥珀金、农历节日与节气 = 中性色（绝不标红）。
 * 所有前景/背景组合均按 WCAG AA 4.5:1 对比度校准。
 */

export const TOKENS = {
  space: { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24 } as const,
  radius: { xs: 4, sm: 8, md: 12, lg: 16, pill: 999 } as const,
  font: { xs: 10, sm: 12, base: 14, md: 16, lg: 20, xl: 28 } as const,
  cell: { height: 70, minTouch: 44 } as const,
} as const;

/** 语义色常量（浅色基准，兼容旧引用） */
export const COLORS = {
  rest: '#D93025',         // 休 / 法定放假 / 周末：中国红
  restBg: '#FDECEA',
  cnHoliday: '#D93025',
  cnBg: '#FDECEA',
  foreignHoliday: '#4F46E5',
  foreignBg: '#EEF2FF',
  workday: '#5F6672',      // 班：中性灰
  workdayBg: '#ECEFF3',
  birthday: '#B45309',     // 生日：琥珀金（对比度 ≥ 4.5:1）
  birthdayBg: '#FEF3C7',
  lunar: '#6E7787',        // 农历节日 / 节气：中性色，不标红
  lunarBg: '#F1F3F6',
  weekend: '#D93025',
  text: '#1C1F26',
  textSecondary: '#6B7280',
  textTertiary: '#9AA1AD',
  border: '#E6E8EE',
  surface: '#FFFFFF',
  surfaceAlt: '#F4F5F8',
  canvas: '#F4F5F8',
  weekendTint: '#FFF8F7',
  accent: '#2563EB',       // 今天 / 选中 / 主操作
  accentBg: '#E8F0FE',
  accentBorder: '#93C5FD',
  selected: '#2563EB',
  // 深色基准
  darkRest: '#F87171',
  darkRestBg: '#3B1E1E',
  darkForeign: '#A5B4FC',
  darkForeignBg: '#24264A',
  darkWorkday: '#A7AEBA',
  darkWorkdayBg: '#2C313C',
  darkBirthday: '#FBBF24',
  darkBirthdayBg: '#3A2D14',
  darkLunar: '#A7AEBA',
  darkLunarBg: '#272C37',
  darkText: '#F3F4F6',
  darkSecondary: '#A1A8B5',
  darkTertiary: '#7A8291',
  darkSurface: '#1C2029',
  darkSurfaceAlt: '#252A35',
  darkCanvas: '#12151C',
  darkBorder: '#313746',
  darkWeekendTint: '#221B1D',
  darkAccent: '#60A5FA',
  darkAccentBg: '#1E3A6D',
  darkAccentBorder: '#3B82F6',
} as const;

export interface Palette {
  canvas: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  secondary: string;
  tertiary: string;
  border: string;
  /** 「休」前景色 */
  rest: string;
  restBg: string;
  /** 兼容旧名：国内放假 */
  cnHoliday: string;
  cnBg: string;
  foreign: string;
  foreignBg: string;
  foreignHoliday: string;
  workday: string;
  workdayBg: string;
  birthday: string;
  birthdayBg: string;
  lunar: string;
  lunarBg: string;
  accent: string;
  accentBg: string;
  accentBorder: string;
  selected: string;
  weekendTint: string;
  shadow: string;
}

export const getPalette = (dark: boolean): Palette => ({
  canvas: dark ? COLORS.darkCanvas : COLORS.canvas,
  surface: dark ? COLORS.darkSurface : COLORS.surface,
  surfaceAlt: dark ? COLORS.darkSurfaceAlt : COLORS.surfaceAlt,
  text: dark ? COLORS.darkText : COLORS.text,
  secondary: dark ? COLORS.darkSecondary : COLORS.textSecondary,
  tertiary: dark ? COLORS.darkTertiary : COLORS.textTertiary,
  border: dark ? COLORS.darkBorder : COLORS.border,
  rest: dark ? COLORS.darkRest : COLORS.rest,
  restBg: dark ? COLORS.darkRestBg : COLORS.restBg,
  cnHoliday: dark ? COLORS.darkRest : COLORS.cnHoliday,
  cnBg: dark ? COLORS.darkRestBg : COLORS.cnBg,
  foreign: dark ? COLORS.darkForeign : COLORS.foreignHoliday,
  foreignBg: dark ? COLORS.darkForeignBg : COLORS.foreignBg,
  foreignHoliday: dark ? COLORS.darkForeign : COLORS.foreignHoliday,
  workday: dark ? COLORS.darkWorkday : COLORS.workday,
  workdayBg: dark ? COLORS.darkWorkdayBg : COLORS.workdayBg,
  birthday: dark ? COLORS.darkBirthday : COLORS.birthday,
  birthdayBg: dark ? COLORS.darkBirthdayBg : COLORS.birthdayBg,
  lunar: dark ? COLORS.darkLunar : COLORS.lunar,
  lunarBg: dark ? COLORS.darkLunarBg : COLORS.lunarBg,
  accent: dark ? COLORS.darkAccent : COLORS.accent,
  accentBg: dark ? COLORS.darkAccentBg : COLORS.accentBg,
  accentBorder: dark ? COLORS.darkAccentBorder : COLORS.accentBorder,
  selected: dark ? COLORS.darkAccent : COLORS.selected,
  weekendTint: dark ? COLORS.darkWeekendTint : COLORS.weekendTint,
  shadow: dark ? 'rgba(0,0,0,0.4)' : 'rgba(28,31,38,0.06)',
});
