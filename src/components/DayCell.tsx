import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, getPalette } from '../constants/theme';
import type { DayInfo, HolidayItem } from '../types';

interface Props {
  info: DayInfo | null;
  selected: boolean;
  isToday: boolean;
  dark: boolean;
  onPress: (date: string) => void;
}

const PRIORITY: Record<HolidayItem['kind'], number> = {
  cn: 0,
  workday: 1,
  foreign: 2,
  birthday: 3,
  lunarFestival: 4,
  solarTerm: 5,
};

function badgeFor(item: HolidayItem): { bg: string; fg: string; label: string } {
  switch (item.kind) {
    case 'cn':
      return { bg: COLORS.cnBg, fg: COLORS.cnHoliday, label: shortName(item.name) };
    case 'foreign':
      return { bg: COLORS.foreignBg, fg: COLORS.foreignHoliday, label: shortName(item.name) };
    case 'workday':
      return { bg: COLORS.workdayBg, fg: COLORS.workday, label: '班' };
    case 'birthday':
      return { bg: COLORS.birthdayBg, fg: COLORS.birthday, label: shortName(item.name) };
    case 'lunarFestival':
      return { bg: COLORS.cnBg, fg: COLORS.cnHoliday, label: shortName(item.name) };
    case 'solarTerm':
      return { bg: COLORS.workdayBg, fg: COLORS.lunar, label: shortName(item.name) };
  }
}

function shortName(name: string): string {
  return name.replace(/ · 放假$/, '').slice(0, 5);
}

export default function DayCell({ info, selected, isToday, dark, onPress }: Props) {
  const palette = getPalette(dark);
  if (!info) return <View style={styles.cell} />;

  const sorted = [...info.items].sort((a, b) => PRIORITY[a.kind] - PRIORITY[b.kind]);
  const badges = sorted.slice(0, 2).map(badgeFor);
  const isCn = sorted.some((i) => i.kind === 'cn' || i.kind === 'lunarFestival');
  const isForeign = sorted.some((i) => i.kind === 'foreign');
  const isBirthday = sorted.some((i) => i.kind === 'birthday');
  const isWorkday = info.isWorkdayOverride;

  let dayColor = palette.text;
  if (isCn) dayColor = COLORS.cnHoliday;
  else if (isForeign) dayColor = COLORS.foreignHoliday;
  else if (isBirthday) dayColor = COLORS.birthday;
  else if (isWorkday) dayColor = COLORS.workday;
  else if (info.isWeekend) dayColor = COLORS.weekend;

  return (
    <TouchableOpacity
      style={[
        styles.cell,
        { backgroundColor: selected ? (dark ? '#1E3A6D' : '#E8F0FE') : 'transparent' },
      ]}
      onPress={() => onPress(info.date)}
      activeOpacity={0.7}
    >
      <View style={styles.topRow}>
        <Text
          style={[
            styles.dayNum,
            { color: dayColor, fontWeight: selected || isCn || isForeign ? '600' : '400' },
          ]}
        >
          {info.day}
        </Text>
        {isToday && <View style={[styles.todayDot, { backgroundColor: COLORS.selected }]} />}
        {isWorkday && <View style={[styles.workFlag, { backgroundColor: palette.surfaceAlt }]}><Text style={[styles.workFlagText, { color: COLORS.workday }]}>班</Text></View>}
      </View>
      <Text style={[styles.lunar, { color: palette.secondary }]} numberOfLines={1}>
        {info.lunarText}
      </Text>
      <View style={styles.badges}>
        {badges.map((b, idx) => (
          <View key={idx} style={[styles.badge, { backgroundColor: dark ? palette.surfaceAlt : b.bg }]}>
            <Text style={[styles.badgeText, { color: b.fg }]} numberOfLines={1}>
              {b.label}
            </Text>
          </View>
        ))}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  cell: {
    flex: 1,
    minHeight: 62,
    paddingHorizontal: 2,
    paddingVertical: 4,
    alignItems: 'center',
    borderRadius: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  dayNum: {
    fontSize: 15,
  },
  todayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  workFlag: {
    borderRadius: 3,
    paddingHorizontal: 2,
  },
  workFlagText: {
    fontSize: 9,
  },
  lunar: {
    fontSize: 10,
    marginTop: 1,
  },
  badges: {
    width: '100%',
    gap: 1,
    marginTop: 2,
  },
  badge: {
    borderRadius: 3,
    paddingHorizontal: 2,
    paddingVertical: 1,
  },
  badgeText: {
    fontSize: 9,
    textAlign: 'center',
  },
});
