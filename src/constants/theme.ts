export const COLORS = {
  cnHoliday: '#D93025',      // 国内法定放假：中国红
  foreignHoliday: '#4F46E5', // 国外公共假日：蓝紫
  workday: '#8A8F98',        // 调休补班：灰色
  birthday: '#D97706',       // 生日：金色
  lunar: '#6B7280',          // 农历与节气：浅灰
  weekend: '#B91C1C',        // 周末数字
  text: '#1F2329',
  textSecondary: '#6B7280',
  border: '#E5E7EB',
  surface: '#FFFFFF',
  surfaceAlt: '#F7F8FA',
  cnBg: '#FDECEA',
  foreignBg: '#EEF2FF',
  workdayBg: '#F1F2F4',
  birthdayBg: '#FEF3C7',
  selected: '#2563EB',
  darkText: '#F3F4F6',
  darkSecondary: '#9CA3AF',
  darkSurface: '#1C1F26',
  darkSurfaceAlt: '#242833',
  darkBorder: '#343A46',
  darkCnBg: '#3B1D1B',
  darkForeignBg: '#22244A',
  darkWorkdayBg: '#2D313B',
  darkBirthdayBg: '#3B2E12',
} as const;

export interface Palette {
  text: string;
  secondary: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  cnBg: string;
  foreignBg: string;
  workdayBg: string;
  birthdayBg: string;
}

export const getPalette = (dark: boolean): Palette => ({
  text: dark ? COLORS.darkText : COLORS.text,
  secondary: dark ? COLORS.darkSecondary : COLORS.textSecondary,
  surface: dark ? COLORS.darkSurface : COLORS.surface,
  surfaceAlt: dark ? COLORS.darkSurfaceAlt : COLORS.surfaceAlt,
  border: dark ? COLORS.darkBorder : COLORS.border,
  cnBg: dark ? COLORS.darkCnBg : COLORS.cnBg,
  foreignBg: dark ? COLORS.darkForeignBg : COLORS.foreignBg,
  workdayBg: dark ? COLORS.darkWorkdayBg : COLORS.workdayBg,
  birthdayBg: dark ? COLORS.darkBirthdayBg : COLORS.birthdayBg,
});
