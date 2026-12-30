import React, { useMemo, useRef } from 'react';
import {
  Animated,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { getPalette, TOKENS } from '../constants/theme';
import type { DayContext } from '../data/holidayService';
import { getDayInfo } from '../data/holidayService';
import { buildMonthGrid } from '../utils/date';
import DayCell from './DayCell';

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];
const SWIPE_THRESHOLD = 45;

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

  const [todayYear, todayMonth] = today.split('-').map(Number);
  const isCurrentMonth = year === todayYear && month === todayMonth;

  const dragX = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;

  const panResponder = useRef(
    PanResponder.create({
      // 仅接管明显的水平手势，避免与外层 ScrollView 的纵向滚动冲突
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dx) > 16 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.25,
      onPanResponderMove: (_, gesture) => {
        dragX.setValue(Math.max(-26, Math.min(26, gesture.dx * 0.16)));
      },
      onPanResponderRelease: (_, gesture) => {
        Animated.spring(dragX, {
          toValue: 0,
          useNativeDriver: true,
          speed: 20,
          bounciness: 4,
        }).start();
        if (gesture.dx < -SWIPE_THRESHOLD) onNext();
        else if (gesture.dx > SWIPE_THRESHOLD) onPrev();
      },
      onPanResponderTerminate: () => {
        Animated.spring(dragX, { toValue: 0, useNativeDriver: true }).start();
      },
    }),
  ).current;

  const triggerSwitch = (fn: () => void) => {
    fade.setValue(0.55);
    fn();
    Animated.timing(fade, { toValue: 1, duration: 200, useNativeDriver: true }).start();
  };

  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.navBtn, { backgroundColor: palette.surfaceAlt }]}
          onPress={() => triggerSwitch(onPrev)}
          accessibilityRole="button"
          accessibilityLabel="上个月"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={[styles.navArrow, { color: palette.text }]}>‹</Text>
        </TouchableOpacity>

        <View style={styles.titleBlock}>
          <Text style={[styles.yearText, { color: palette.secondary }]}>{year} 年</Text>
          <Text style={[styles.monthText, { color: palette.text }]}>{month} 月</Text>
        </View>

        <TouchableOpacity
          style={[
            styles.todayBtn,
            {
              backgroundColor: isCurrentMonth ? palette.accentBg : palette.accent,
              borderColor: palette.accent,
            },
          ]}
          onPress={onToday}
          accessibilityRole="button"
          accessibilityLabel={isCurrentMonth ? '今天' : '回到今天'}
        >
          <Text style={[styles.todayBtnText, { color: isCurrentMonth ? palette.accent : '#FFFFFF' }]}>
            {isCurrentMonth ? '今天' : '回今天'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navBtn, { backgroundColor: palette.surfaceAlt }]}
          onPress={() => triggerSwitch(onNext)}
          accessibilityRole="button"
          accessibilityLabel="下个月"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={[styles.navArrow, { color: palette.text }]}>›</Text>
        </TouchableOpacity>
      </View>

      <Animated.View
        style={[
          styles.gridArea,
          {
            opacity: fade,
            transform: [{ translateX: dragX }],
          },
        ]}
        {...panResponder.panHandlers}
      >
        <View style={[styles.weekRow, { borderBottomColor: palette.border }]}>
          {WEEKDAYS.map((w, idx) => (
            <Text
              key={w}
              style={[
                styles.weekText,
                { color: idx >= 5 ? palette.rest : palette.secondary },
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
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 12,
    marginTop: 8,
    borderRadius: TOKENS.radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    paddingTop: 10,
    paddingBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingBottom: 10,
  },
  navBtn: {
    width: TOKENS.cell.minTouch,
    height: TOKENS.cell.minTouch,
    borderRadius: TOKENS.radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navArrow: {
    fontSize: 26,
    lineHeight: 28,
    marginTop: -2,
  },
  titleBlock: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  yearText: {
    fontSize: 13,
    fontWeight: '500',
  },
  monthText: {
    fontSize: TOKENS.font.lg,
    fontWeight: '700',
  },
  todayBtn: {
    height: 30,
    paddingHorizontal: 12,
    borderRadius: TOKENS.radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  gridArea: {
    overflow: 'hidden',
  },
  weekRow: {
    flexDirection: 'row',
    paddingHorizontal: 6,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginHorizontal: 10,
  },
  weekText: {
    flex: 1,
    textAlign: 'center',
    fontSize: TOKENS.font.sm,
    fontWeight: '600',
  },
  weekGrid: {
    flexDirection: 'row',
    paddingHorizontal: 6,
  },
});
