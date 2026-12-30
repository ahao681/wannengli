import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COUNTRIES } from '../constants/countries';
import { COLORS, getPalette } from '../constants/theme';

interface Props {
  countries: string[];
  dark: boolean;
  notificationGranted: boolean;
  refreshing: boolean;
  onToggleCountry: (code: string) => void;
  onRefresh: () => void;
}

export default function SettingsScreen({
  countries,
  dark,
  notificationGranted,
  refreshing,
  onToggleCountry,
  onRefresh,
}: Props) {
  const palette = getPalette(dark);

  return (
    <ScrollView style={[styles.root, { backgroundColor: palette.surfaceAlt }]}>
      <Text style={[styles.title, { color: palette.text }]}>设置</Text>

      <View style={[styles.card, { backgroundColor: palette.surface }]}>
        <Text style={[styles.sectionTitle, { color: palette.text }]}>显示的国外节假日</Text>
        <Text style={[styles.desc, { color: palette.secondary }]}>
          选择要标注的国家或地区，数据来自 Nager.Date，缓存 30 天，离线可用。
        </Text>
        <View style={styles.chips}>
          {COUNTRIES.map((c) => {
            const active = countries.includes(c.code);
            return (
              <TouchableOpacity
                key={c.code}
                onPress={() => onToggleCountry(c.code)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? COLORS.foreignBg : palette.surfaceAlt,
                    borderColor: active ? COLORS.foreignHoliday : palette.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? COLORS.foreignHoliday : palette.text },
                  ]}
                >
                  {c.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: palette.surface }]}>
        <Text style={[styles.sectionTitle, { color: palette.text }]}>生日提醒</Text>
        <Text style={[styles.desc, { color: palette.secondary }]}>
          通知权限：{notificationGranted ? '已开启' : '未开启（请在系统设置中允许通知）'}
        </Text>
        <Text style={[styles.desc, { color: palette.secondary }]}>
          每次打开 App 会自动重新排程未来两年的生日通知，避免系统重启后提醒丢失。
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: palette.surface }]}>
        <Text style={[styles.sectionTitle, { color: palette.text }]}>数据来源</Text>
        <Text style={[styles.desc, { color: palette.secondary }]}>
          国内放假与调休按国务院办公厅年度通知内置（当前含 2026、2027 年）；每年 11 月新通知发布后，更新 src/constants/cnHolidays.ts 即可。
        </Text>
        <Text style={[styles.desc, { color: palette.secondary }]}>
          农历、二十四节气与传统节日由 lunar-javascript 本地计算，完全离线。
        </Text>
        <TouchableOpacity
          onPress={onRefresh}
          disabled={refreshing}
          style={[styles.refreshBtn, { borderColor: palette.border }]}
        >
          <Text style={{ color: COLORS.selected, fontSize: 14 }}>
            {refreshing ? '正在更新国外节假日…' : '立即刷新国外节假日数据'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.bottomSpace} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  title: { fontSize: 20, fontWeight: '600', paddingHorizontal: 16, paddingVertical: 14 },
  card: { marginHorizontal: 12, marginBottom: 12, borderRadius: 12, padding: 14 },
  sectionTitle: { fontSize: 15, fontWeight: '600' },
  desc: { fontSize: 12, marginTop: 6, lineHeight: 18 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  chip: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  chipText: { fontSize: 13 },
  refreshBtn: { borderWidth: 1, borderRadius: 8, paddingVertical: 10, alignItems: 'center', marginTop: 14 },
  bottomSpace: { height: 24 },
});
