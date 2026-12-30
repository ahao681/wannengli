import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COUNTRIES } from '../constants/countries';
import { getPalette, TOKENS } from '../constants/theme';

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
    <ScrollView style={[styles.root, { backgroundColor: palette.canvas }]}>
      <Text style={[styles.title, { color: palette.text }]}>设置</Text>

      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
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
                    backgroundColor: active ? palette.foreignBg : palette.surfaceAlt,
                    borderColor: active ? palette.foreign : palette.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? palette.foreign : palette.text, fontWeight: active ? '600' : '400' },
                  ]}
                >
                  {c.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <Text style={[styles.sectionTitle, { color: palette.text }]}>生日提醒</Text>
        <Text style={[styles.desc, { color: palette.secondary }]}>
          通知权限：{notificationGranted ? '已开启' : '未开启（请在系统设置中允许通知）'}
        </Text>
        <Text style={[styles.desc, { color: palette.secondary }]}>
          每次打开 App 会自动重新排程未来两年的生日通知，避免系统重启后提醒丢失。
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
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
          <Text style={{ color: palette.accent, fontSize: TOKENS.font.base, fontWeight: '600' }}>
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
  title: { fontSize: TOKENS.font.lg, fontWeight: '700', paddingHorizontal: TOKENS.space.lg, paddingVertical: TOKENS.space.md },
  card: { marginHorizontal: 12, marginBottom: 12, borderRadius: TOKENS.radius.md, borderWidth: StyleSheet.hairlineWidth, padding: TOKENS.space.lg },
  sectionTitle: { fontSize: TOKENS.font.base, fontWeight: '700' },
  desc: { fontSize: TOKENS.font.sm, marginTop: 6, lineHeight: 18 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  chip: { borderWidth: 1, borderRadius: TOKENS.radius.sm, paddingHorizontal: 10, paddingVertical: 7 },
  chipText: { fontSize: TOKENS.font.base },
  refreshBtn: { borderWidth: 1, borderRadius: TOKENS.radius.sm, paddingVertical: 11, alignItems: 'center', marginTop: 14 },
  bottomSpace: { height: TOKENS.space.xxl },
});
