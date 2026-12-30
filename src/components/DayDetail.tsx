import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getPalette, TOKENS } from '../constants/theme';
import type { DayInfo, HolidayItem } from '../types';
import { getLunarInfo } from '../utils/lunar';

const WEEK_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

const KIND_LABEL: Record<HolidayItem['kind'], string> = {
  cn: '休',
  workday: '班',
  foreign: '国外',
  birthday: '生日',
  lunarFestival: '农历',
  solarTerm: '节气',
};

function kindColors(kind: HolidayItem['kind'], dark: boolean) {
  const p = getPalette(dark);
  switch (kind) {
    case 'cn':
      return { fg: p.rest, bg: p.restBg };
    case 'workday':
      return { fg: p.workday, bg: p.workdayBg };
    case 'foreign':
      return { fg: p.foreign, bg: p.foreignBg };
    case 'birthday':
      return { fg: p.birthday, bg: p.birthdayBg };
    case 'lunarFestival':
    case 'solarTerm':
      return { fg: p.lunar, bg: p.lunarBg };
  }
}

interface Props {
  info: DayInfo;
  dark: boolean;
}

export default function DayDetail({ info, dark }: Props) {
  const palette = getPalette(dark);
  const lunar = getLunarInfo(info.year, info.month, info.day);
  const lunarFull = `${lunar.isLeapMonth ? '闰' : ''}${lunar.monthText}月${lunar.dayText}`;

  const status = info.isMakeupWorkday
    ? { text: '调休补班', fg: palette.workday, bg: palette.workdayBg }
    : info.isRestDay
      ? { text: '休息日', fg: palette.rest, bg: palette.restBg }
      : { text: '工作日', fg: palette.secondary, bg: palette.surfaceAlt };

  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <View style={styles.headerRow}>
        <View style={styles.dateBlock}>
          <Text style={[styles.dateTitle, { color: palette.text }]}>
            {info.month} 月 {info.day} 日
          </Text>
          <Text style={[styles.lunarTitle, { color: palette.secondary }]}>
            {WEEK_NAMES[info.weekday]} · 农历 {lunarFull}
            {lunar.solarTerm ? ` · ${lunar.solarTerm}` : ''}
          </Text>
        </View>
        <View style={[styles.statusPill, { backgroundColor: status.bg }]}>
          <Text style={[styles.statusText, { color: status.fg }]}>{status.text}</Text>
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: palette.border }]} />

      {info.items.length === 0 ? (
        <Text style={[styles.empty, { color: palette.tertiary }]}>
          这一天没有节假日或生日
        </Text>
      ) : (
        <View style={styles.list}>
          {info.items.map((item, idx) => {
            const c = kindColors(item.kind, dark);
            return (
              <View key={`${item.kind}-${item.name}-${idx}`} style={styles.item}>
                <View style={[styles.tag, { backgroundColor: c.bg }]}>
                  <Text style={[styles.tagText, { color: c.fg }]}>{KIND_LABEL[item.kind]}</Text>
                </View>
                <View style={styles.itemBody}>
                  <Text style={[styles.itemName, { color: palette.text }]}>{item.name}</Text>
                  {item.detail ? (
                    <Text style={[styles.itemDetail, { color: palette.secondary }]}>
                      {item.detail}
                    </Text>
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 12,
    marginTop: 10,
    borderRadius: TOKENS.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  dateBlock: { flex: 1 },
  dateTitle: {
    fontSize: TOKENS.font.md,
    fontWeight: '700',
  },
  lunarTitle: {
    fontSize: TOKENS.font.sm,
    marginTop: 3,
  },
  statusPill: {
    borderRadius: TOKENS.radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusText: {
    fontSize: TOKENS.font.xs,
    fontWeight: '700',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 12,
  },
  empty: {
    fontSize: TOKENS.font.base,
    paddingVertical: 4,
  },
  list: {
    gap: 10,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  tag: {
    borderRadius: TOKENS.radius.xs,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginTop: 1,
  },
  tagText: {
    fontSize: TOKENS.font.xs,
    fontWeight: '700',
  },
  itemBody: {
    flex: 1,
  },
  itemName: {
    fontSize: TOKENS.font.base,
  },
  itemDetail: {
    fontSize: TOKENS.font.sm,
    marginTop: 2,
    lineHeight: 17,
  },
});
