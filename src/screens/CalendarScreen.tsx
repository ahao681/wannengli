import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import DayDetail from '../components/DayDetail';
import Legend from '../components/Legend';
import MonthCalendar from '../components/MonthCalendar';
import { getPalette, TOKENS } from '../constants/theme';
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
    <ScrollView
      style={[styles.root, { backgroundColor: palette.canvas }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.brand}>
        <Text style={[styles.brandTitle, { color: palette.text }]}>万能历</Text>
        <Text style={[styles.brandSub, { color: palette.tertiary }]}>
          国内外节假日 · 农历 · 生日提醒
        </Text>
      </View>

      <MonthCalendar {...props} />
      <Legend dark={props.dark} />
      <DayDetail info={info} dark={props.dark} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingBottom: TOKENS.space.xxl },
  brand: {
    paddingHorizontal: TOKENS.space.lg,
    paddingTop: TOKENS.space.md,
    paddingBottom: TOKENS.space.xs,
  },
  brandTitle: {
    fontSize: TOKENS.font.xl,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  brandSub: {
    fontSize: TOKENS.font.sm,
    marginTop: 2,
  },
});
