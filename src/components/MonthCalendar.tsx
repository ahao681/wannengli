import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, getPalette } from '../constants/theme';
import type { DayContext } from '../data/holidayService';
import { getDayInfo } from '../data/holidayService';
import { buildMonthGrid, monthLabel } from '../utils/date';
import DayCell from './DayCell';

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];

interface Props {
  year: number;
  month: number;
  today: string;
  selectedDate: string;
  ctx: DayContext;
  dark: boolean;
  onSelect: (date: string) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}

export default function MonthCalendar({
  year,
  month,
  today,
  selectedDate,
  ctx,
  dark,
  onSelect,
  onPrev,
  onNext,
  onToday,
}: Props) {
  const palette = getPalette(dark);
  const cells = useMemo(() => buildMonthGrid(year, month), [year, month]);
  const rows = useMemo(() => {
    const result: Array<Array<string | null>> = [];
    for (let i = 0; i < cells.length; i += 7) result.push(cells.slice(i, i + 7));
    return result;
  }, [cells]);

  return (
    <View style={[styles.container, { backgroundColor: palette.surface }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.navBtn} onPress={onPrev}>
          <Text style={[styles.navText, { color: palette.text }]}>‹</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onToday}>
          <Text style={[styles.title, { color: palette.text }]}>{monthLabel(year, month)}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navBtn} onPress={onNext}>
          <Text style={[styles.navText, { color: palette.text }]}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.weekRow}>
        {WEEKDAYS.map((w, idx) => (
          <Text
            key={w}
            style={[
              styles.weekText,
              { color: idx >= 5 ? COLORS.weekend : palette.secondary },
            ]}
          >
            {w}
          </Text>
        ))}
      </View>

      {rows.map((row, rowIdx) => (
        <View key={rowIdx} style={styles.weekGrid}>
          {row.map((date, colIdx) => (
            <DayCell
              key={date ?? `empty-${rowIdx}-${colIdx}`}
              info={date ? getDayInfo(date, ctx) : null}
              selected={date === selectedDate}
              isToday={date === today}
              dark={dark}
              onPress={onSelect}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: {
    fontSize: 19,
    fontWeight: '600',
  },
  navBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  navText: {
    fontSize: 26,
    lineHeight: 28,
  },
  weekRow: {
    flexDirection: 'row',
    paddingHorizontal: 6,
    paddingBottom: 6,
  },
  weekText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
  },
  weekGrid: {
    flexDirection: 'row',
    paddingHorizontal: 6,
  },
});
