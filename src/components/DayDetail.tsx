import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, getPalette } from '../constants/theme';
import type { DayInfo, HolidayItem } from '../types';
import { getLunarInfo } from '../utils/lunar';

const WEEK_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

const KIND_LABEL: Record<HolidayItem['kind'], string> = {
  cn: '国内',
  workday: '补班',
  foreign: '国外',
  birthday: '生日',
  lunarFestival: '农历',
  solarTerm: '节气',
};

function kindColor(kind: HolidayItem['kind']): string {
  switch (kind) {
    case 'cn':
    case 'lunarFestival':
      return COLORS.cnHoliday;
    case 'foreign':
      return COLORS.foreignHoliday;
    case 'workday':
      return COLORS.workday;
    case 'birthday':
      return COLORS.birthday;
    case 'solarTerm':
      return COLORS.lunar;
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

  return (
    <View style={[styles.card, { backgroundColor: palette.surface }]}>
      <Text style={[styles.dateTitle, { color: palette.text }]}>
        {info.month} 月 {info.day} 日 · {WEEK_NAMES[info.weekday]}
      </Text>
      <Text style={[styles.lunarTitle, { color: palette.secondary }]}>
        农历 {lunarFull}
        {lunar.solarTerm ? ` · ${lunar.solarTerm}` : ''}
      </Text>

      {info.items.length === 0 ? (
        <Text style={[styles.empty, { color: palette.secondary }]}>
          这一天没有节假日或生日
        </Text>
      ) : (
        <View style={styles.list}>
          {info.items.map((item, idx) => (
            <View key={`${item.kind}-${item.name}-${idx}`} style={styles.item}>
              <View style={[styles.tag, { backgroundColor: kindColor(item.kind) }]}>
                <Text style={styles.tagText}>{KIND_LABEL[item.kind]}</Text>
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
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 12,
    marginTop: 10,
    borderRadius: 12,
    padding: 14,
  },
  dateTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  lunarTitle: {
    fontSize: 12,
    marginTop: 3,
  },
  empty: {
    fontSize: 13,
    marginTop: 14,
  },
  list: {
    marginTop: 12,
    gap: 10,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  tag: {
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 2,
    marginTop: 1,
  },
  tagText: {
    color: '#FFFFFF',
    fontSize: 10,
  },
  itemBody: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
  },
  itemDetail: {
    fontSize: 11,
    marginTop: 2,
  },
});
