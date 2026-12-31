import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { getPalette, TOKENS } from '../constants/theme';
import type { Birthday } from '../types';

interface Props {
  visible: boolean;
  editing: Birthday | null;
  dark: boolean;
  onClose: () => void;
  onSave: (data: Omit<Birthday, 'id' | 'createdAt'>) => void;
  onDelete?: (id: string) => void;
}

const REMIND_OPTIONS = [0, 1, 3, 7];

export default function BirthdayModal({
  visible,
  editing,
  dark,
  onClose,
  onSave,
  onDelete,
}: Props) {
  const palette = getPalette(dark);
  const [name, setName] = useState(editing?.name ?? '');
  const [type, setType] = useState<'solar' | 'lunar'>(editing?.type ?? 'solar');
  const [month, setMonth] = useState(String(editing?.month ?? 1));
  const [day, setDay] = useState(String(editing?.day ?? 1));
  const [leapMonth, setLeapMonth] = useState(editing?.leapMonth ?? false);
  const [remindDaysBefore, setRemind] = useState(editing?.remindDaysBefore ?? 1);

  React.useEffect(() => {
    if (visible) {
      setName(editing?.name ?? '');
      setType(editing?.type ?? 'solar');
      setMonth(String(editing?.month ?? 1));
      setDay(String(editing?.day ?? 1));
      setLeapMonth(editing?.leapMonth ?? false);
      setRemind(editing?.remindDaysBefore ?? 1);
    }
  }, [visible, editing]);

  const handleSave = () => {
    const trimmed = name.trim();
    const m = Number(month);
    const d = Number(day);
    if (!trimmed) return;
    if (!Number.isInteger(m) || m < 1 || m > 12) return;
    if (!Number.isInteger(d) || d < 1 || d > (type === 'lunar' ? 30 : 31)) return;
    onSave({ name: trimmed, type, month: m, day: d, remindDaysBefore, leapMonth: type === 'lunar' ? leapMonth : false });
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.keyboardArea}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.overlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="关闭弹窗"
          />
          <View style={[styles.sheet, { backgroundColor: palette.surface }]}>
          <View style={styles.sheetHeader}>
            <Text style={[styles.sheetTitle, { color: palette.text }]}>
              {editing ? '编辑生日' : '添加生日'}
            </Text>
            <Pressable onPress={onClose}>
              <Text style={[styles.close, { color: palette.secondary }]}>取消</Text>
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            showsVerticalScrollIndicator={false}
          >
            <Text style={[styles.label, { color: palette.secondary }]}>姓名</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="例如：妈妈"
              placeholderTextColor={palette.secondary}
              style={[styles.input, { color: palette.text, borderColor: palette.border }]}
            />

            <Text style={[styles.label, { color: palette.secondary }]}>历法</Text>
            <View style={styles.segment}>
              {(['solar', 'lunar'] as const).map((t) => (
                <Pressable
                  key={t}
                  onPress={() => setType(t)}
                  style={[
                    styles.segmentBtn,
                    type === t ? { backgroundColor: palette.accent } : { backgroundColor: palette.surfaceAlt },
                  ]}
                >
                  <Text style={[styles.segmentText, { color: type === t ? '#FFFFFF' : palette.text }]}>
                    {t === 'solar' ? '公历' : '农历'}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.twoCols}>
              <View style={styles.col}>
                <Text style={[styles.label, { color: palette.secondary }]}>月份 (1-12)</Text>
                <TextInput
                  value={month}
                  onChangeText={setMonth}
                  keyboardType="number-pad"
                  style={[styles.input, { color: palette.text, borderColor: palette.border }]}
                />
              </View>
              <View style={styles.col}>
                <Text style={[styles.label, { color: palette.secondary }]}>
                  日期 (1-{type === 'lunar' ? 30 : 31})
                </Text>
                <TextInput
                  value={day}
                  onChangeText={setDay}
                  keyboardType="number-pad"
                  style={[styles.input, { color: palette.text, borderColor: palette.border }]}
                />
              </View>
            </View>

            {type === 'lunar' && (
              <View style={styles.switchRow}>
                <Text style={[styles.label, { color: palette.text }]}>农历闰月</Text>
                <Switch value={leapMonth} onValueChange={setLeapMonth} />
              </View>
            )}

            <Text style={[styles.label, { color: palette.secondary }]}>提前提醒</Text>
            <View style={styles.segment}>
              {REMIND_OPTIONS.map((n) => (
                <Pressable
                  key={n}
                  onPress={() => setRemind(n)}
                  style={[
                    styles.segmentBtn,
                    remindDaysBefore === n
                      ? { backgroundColor: palette.accent }
                      : { backgroundColor: palette.surfaceAlt },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      { color: remindDaysBefore === n ? '#FFFFFF' : palette.text },
                    ]}
                  >
                    {n === 0 ? '当天' : `${n} 天`}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              onPress={handleSave}
              style={[styles.saveBtn, { backgroundColor: palette.accent }]}
            >
              <Text style={styles.saveText}>保存</Text>
            </Pressable>

            {editing && onDelete && (
              <Pressable onPress={() => onDelete(editing.id)} style={styles.deleteBtn}>
                <Text style={{ color: palette.rest, fontSize: 14 }}>删除这个生日</Text>
              </Pressable>
            )}
          </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  keyboardArea: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    padding: 18,
    maxHeight: '92%',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sheetTitle: { fontSize: 18, fontWeight: '600' },
  close: { fontSize: 14 },
  label: { fontSize: 12, marginTop: 12, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  segment: { flexDirection: 'row', gap: 8 },
  segmentBtn: { flex: 1, borderRadius: 8, paddingVertical: 9, alignItems: 'center' },
  segmentText: { fontSize: 13 },
  twoCols: { flexDirection: 'row', gap: 10 },
  col: { flex: 1 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 },
  saveBtn: { borderRadius: 10, paddingVertical: 13, alignItems: 'center', marginTop: 20 },
  saveText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  deleteBtn: { alignItems: 'center', paddingVertical: 14 },
});
