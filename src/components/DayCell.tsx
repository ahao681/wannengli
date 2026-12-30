import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getPalette, TOKENS } from '../constants/theme';
import type { DayInfo, HolidayItem } from '../types';

interface Props {
  info: DayInfo | null;
  selected: boolean;
  isToday: boolean;
  dark: boolean;
  onPress: (date: string) => void;
}

/** 标签排序优先级；workday 由右上角「班」角标表达，不重复占标签位 */
const PRIORITY: Record<HolidayItem['kind'], number> = {
  cn: 0,
  foreign: 1,
  birthday: 2,
  lunarFestival: 3,
  solarTerm: 4,
  workday: 99,
};

interface Badge {
  key: string;
  label: string;
  fg: string;
  bg: string;
}

function badgeFor(item: HolidayItem, dark: boolean): Badge {
  const p = getPalette(dark);
  switch (item.kind) {
    case 'cn':
      return { key: `cn-${item.name}`, label: shortName(item.name), fg: p.rest, bg: p.restBg };
    case 'foreign':
      return { key: `foreign-${item.region}-${item.name}`, label: shortName(item.name), fg: p.foreign, bg: p.foreignBg };
    case 'birthday':
      return { key: `birthday-${item.name}`, label: shortName(item.name), fg: p.birthday, bg: p.birthdayBg };
    case 'lunarFestival':
    case 'solarTerm':
      // 农历节日与节气永远使用中性色，避免"非放假也标红"
      return { key: `lunar-${item.name}`, label: shortName(item.name), fg: p.lunar, bg: p.lunarBg };
    case 'workday':
      return { key: 'workday', label: '班', fg: p.workday, bg: p.workdayBg };
  }
}

function shortName(name: string): string {
  return name.replace(/ · 放假$/, '').slice(0, 5);
}

export default function DayCell({ info, selected, isToday, dark, onPress }: Props) {
  const palette = getPalette(dark);
  if (!info) return <View style={styles.cell} />;

  const displayItems = info.items
    .filter((i) => i.kind !== 'workday')
    .sort((a, b) => PRIORITY[a.kind] - PRIORITY[b.kind]);
  const badges = displayItems.slice(0, 2).map((item) => badgeFor(item, dark));
  const isRest = info.isRestDay;
  const isWork = info.isMakeupWorkday;
  const hasForeign = displayItems.some((i) => i.kind === 'foreign');
  const hasBirthday = displayItems.some((i) => i.kind === 'birthday');

  // 数字颜色：休息日红、补班灰、国外蓝紫、生日金，其余中性
  let dayColor = palette.text;
  if (isRest) dayColor = palette.rest;
  else if (isWork) dayColor = palette.workday;
  else if (hasForeign) dayColor = palette.foreign;
  else if (hasBirthday) dayColor = palette.birthday;

  const cellBg = isToday
    ? palette.accentBg
    : selected
      ? palette.accentBg
      : isRest
        ? palette.weekendTint
        : 'transparent';

  const statusText = isWork ? '班' : isRest ? '休' : '';
  const label = [
    `${info.year}年${info.month}月${info.day}日`,
    isWork ? '调休补班' : isRest ? '休息日' : '',
    info.lunarText,
    ...displayItems.map((i) => i.name),
  ].filter(Boolean).join('，');

  return (
    <TouchableOpacity
      style={[
        styles.cell,
        {
          backgroundColor: cellBg,
          borderWidth: selected || isToday ? 1.5 : 1,
          borderColor: selected || isToday ? palette.accentBorder : 'transparent',
        },
      ]}
      onPress={() => onPress(info.date)}
      activeOpacity={0.65}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
    >
      <View style={styles.topRow}>
        {isToday ? (
          <View style={[styles.todayCircle, { backgroundColor: palette.accent }]}>
            <Text style={styles.todayNum}>{info.day}</Text>
          </View>
        ) : (
          <Text
            style={[
              styles.dayNum,
              {
                color: dayColor,
                fontWeight: isRest || isWork ? '700' : hasForeign || hasBirthday ? '600' : '400',
              },
            ]}
          >
            {info.day}
          </Text>
        )}
      </View>

      {/* 「休」「班」状态角标：参考主流日历，实心小标，与数字颜色形成双重编码 */}
      {statusText ? (
        <View
          style={[
            styles.statusFlag,
            { backgroundColor: isWork ? palette.workday : palette.rest },
          ]}
        >
          <Text style={styles.statusFlagText}>{statusText}</Text>
        </View>
      ) : null}

      <Text
        style={[styles.lunar, { color: isToday ? palette.accent : palette.secondary }]}
        numberOfLines={1}
      >
        {info.lunarText}
      </Text>

      <View style={styles.badges}>
        {badges.map((b) => (
          <View key={b.key} style={[styles.badge, { backgroundColor: b.bg }]}>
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
    height: TOKENS.cell.height,
    paddingHorizontal: 2,
    paddingVertical: 5,
    alignItems: 'center',
    borderRadius: TOKENS.radius.sm,
    marginHorizontal: 1,
  },
  topRow: {
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNum: {
    fontSize: 16,
    lineHeight: 20,
  },
  todayCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayNum: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 20,
  },
  statusFlag: {
    position: 'absolute',
    top: 3,
    right: 3,
    minWidth: 15,
    height: 15,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  statusFlagText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
    lineHeight: 12,
  },
  lunar: {
    fontSize: 10,
    marginTop: 1,
  },
  badges: {
    width: '100%',
    gap: 2,
    marginTop: 3,
  },
  badge: {
    borderRadius: 3,
    paddingHorizontal: 3,
    paddingVertical: 1,
    alignSelf: 'center',
    maxWidth: '100%',
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '500',
    textAlign: 'center',
  },
});
