import React, { useMemo, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { getPalette, TOKENS } from '../constants/theme';
import type { DayContext } from '../data/holidayService';
import { getDayInfo } from '../data/holidayService';
import { buildMonthGrid } from '../utils/date';
import DayCell from './DayCell';

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];
const SWIPE_THRESHOLD = 45;
/** 跟手时最大位移（pt），保证拖动阻尼感而不至于滑出卡片 */
const DRAG_LIMIT = 26;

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

  // 手势回调通过 ref 读取最新一次渲染的切月函数，避免闭包捕获旧月份
  const handlersRef = useRef({ onPrev, onNext });
  handlersRef.current = { onPrev, onNext };

  /**
   * 使用原生层的 Pan 手势（react-native-gesture-handler），而不是 JS 层的 PanResponder：
   * PanResponder 挂在 ScrollView 内部时会被 iOS 原生滚动手势吞掉，横向滑动完全失效。
   * - activeOffsetX：横向移动超过 16pt 才激活，避免误触
   * - failOffsetY：纵向移动超过 14pt 立即失败，把纵向滚动让给外层 ScrollView
   */
  const panGesture = usePanGesture({
    runOnJS: true,
    activeOffsetX: [-16, 16],
    failOffsetY: [-14, 14],
    onUpdate: (event) => {
      dragX.setValue(Math.max(-DRAG_LIMIT, Math.min(DRAG_LIMIT, event.translationX * 0.16)));
    },
    onDeactivate: (event) => {
      const dx = event.translationX;
      if (dx < -SWIPE_THRESHOLD) handlersRef.current.onNext();
      else if (dx > SWIPE_THRESHOLD) handlersRef.current.onPrev();
      else return;
      fade.setValue(0.55);
      Animated.timing(fade, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    },
    onFinalize: () => {
      Animated.spring(dragX, {
        toValue: 0,
        useNativeDriver: true,
        speed: 20,
        bounciness: 4,
      }).start();
    },
  });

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

      <GestureDetector gesture={panGesture}>
        <Animated.View
          style={[
            styles.gridArea,
            {
              opacity: fade,
              transform: [{ translateX: dragX }],
            },
          ]}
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
      </GestureDetector>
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
