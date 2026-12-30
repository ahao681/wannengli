import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import DayDetail from '../components/DayDetail';
import Legend from '../components/Legend';
import MonthCalendar from '../components/MonthCalendar';
import { getPalette } from '../constants/theme';
import type { DayContext } from '../data/holidayService';
import { getDayInfo } from '../data/holidayService';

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

export default function CalendarScreen(props: Props) {
  const palette = getPalette(props.dark);
  const info = getDayInfo(props.selectedDate, props.ctx);

  return (
    <ScrollView style={[styles.root, { backgroundColor: palette.surfaceAlt }]}>
      <MonthCalendar {...props} />
      <Legend />
      <DayDetail info={info} dark={props.dark} />
      <View style={styles.bottomSpace} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bottomSpace: { height: 24 },
});
