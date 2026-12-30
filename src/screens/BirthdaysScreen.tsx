import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getPalette, TOKENS } from '../constants/theme';
import { daysUntil } from '../data/birthdayService';
import { nextOccurrence } from '../data/holidayService';
import type { Birthday } from '../types';
import { todayStr } from '../utils/date';

interface Props {
  birthdays: Birthday[];
  dark: boolean;
  onAdd: () => void;
  onEdit: (b: Birthday) => void;
  onImport: () => void;
}

export default function BirthdaysScreen({
  birthdays,
  dark,
  onAdd,
  onEdit,
  onImport,
}: Props) {
  const palette = getPalette(dark);
  const today = todayStr();

  const sorted = React.useMemo(() => {
    return [...birthdays]
      .map((b) => ({
        birthday: b,
        next: nextOccurrence(b, today),
      }))
      .sort((a, b) => (a.next ?? '9999').localeCompare(b.next ?? '9999'));
  }, [birthdays, today]);

  return (
    <View style={[styles.root, { backgroundColor: palette.canvas }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.text }]}>生日提醒</Text>
        <View style={styles.actions}>
          <TouchableOpacity onPress={onImport} style={styles.actionBtn}>
            <Text style={{ color: palette.accent, fontSize: TOKENS.font.base, fontWeight: '600' }}>
              导入通讯录
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onAdd}
            style={[styles.addBtn, { backgroundColor: palette.accent }]}
          >
            <Text style={styles.addText}>+ 添加</Text>
          </TouchableOpacity>
        </View>
      </View>

      {sorted.length === 0 ? (
        <View style={styles.empty}>
          <Text style={[styles.emptyText, { color: palette.secondary }]}>
            还没有生日记录。点右上角添加，或从通讯录导入带生日的联系人。
          </Text>
        </View>
      ) : (
        <FlatList
          data={sorted}
          keyExtractor={(item) => item.birthday.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const b = item.birthday;
            const days = item.next ? daysUntil(item.next) : null;
            return (
              <TouchableOpacity
                onPress={() => onEdit(b)}
                style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}
              >
                <View style={styles.cardLeft}>
                  <Text style={[styles.name, { color: palette.text }]}>{b.name}</Text>
                  <Text style={[styles.sub, { color: palette.secondary }]}>
                    {b.type === 'lunar' ? '农历' : '公历'} {b.month} 月 {b.day} 日
                    {b.leapMonth ? '（闰月）' : ''}
                    {item.next ? ` · 下次 ${item.next}` : ''}
                  </Text>
                  <Text style={[styles.sub, { color: palette.secondary }]}>
                    提前 {b.remindDaysBefore === 0 ? '当天' : `${b.remindDaysBefore} 天`} 上午 9:00 提醒
                  </Text>
                </View>
                <View style={[styles.countdown, { backgroundColor: palette.birthdayBg }]}>
                  <Text style={[styles.countdownNum, { color: palette.birthday }]}>
                    {days === null ? '—' : days === 0 ? '今天' : `${days} 天`}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: TOKENS.space.lg,
    paddingVertical: TOKENS.space.md,
  },
  title: { fontSize: TOKENS.font.lg, fontWeight: '700' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  actionBtn: { paddingVertical: 6 },
  addBtn: { borderRadius: TOKENS.radius.pill, paddingHorizontal: 14, paddingVertical: 8 },
  addText: { color: '#FFFFFF', fontSize: TOKENS.font.base, fontWeight: '600' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  emptyText: { fontSize: TOKENS.font.base, textAlign: 'center', lineHeight: 22 },
  list: { paddingHorizontal: 12, gap: 10, paddingBottom: TOKENS.space.xxl },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: TOKENS.radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
  },
  cardLeft: { flex: 1 },
  name: { fontSize: TOKENS.font.md, fontWeight: '600' },
  sub: { fontSize: TOKENS.font.sm, marginTop: 4 },
  countdown: { borderRadius: TOKENS.radius.sm, paddingHorizontal: 10, paddingVertical: 6 },
  countdownNum: { fontSize: TOKENS.font.base, fontWeight: '700' },
});
