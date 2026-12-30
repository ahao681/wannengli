import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getPalette, TOKENS } from '../constants/theme';

interface Props {
  dark: boolean;
}

export default function Legend({ dark }: Props) {
  const palette = getPalette(dark);
  const items = [
    { key: 'rest', symbol: '休', bg: palette.rest, fg: '#FFFFFF', label: '放假 / 周末' },
    { key: 'work', symbol: '班', bg: palette.workday, fg: '#FFFFFF', label: '调休补班' },
    { key: 'foreign', symbol: '●', bg: palette.foreignBg, fg: palette.foreign, label: '国外节日' },
    { key: 'birthday', symbol: '●', bg: palette.birthdayBg, fg: palette.birthday, label: '生日' },
    { key: 'lunar', symbol: '●', bg: palette.lunarBg, fg: palette.lunar, label: '农历 / 节气' },
  ];

  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
      {items.map((item) => (
        <View key={item.key} style={styles.item}>
          <View style={[styles.badge, { backgroundColor: item.bg }]}>
            <Text style={[styles.symbol, { color: item.fg }]}>{item.symbol}</Text>
          </View>
          <Text style={[styles.label, { color: palette.secondary }]}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginHorizontal: 12,
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: TOKENS.radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  badge: {
    minWidth: 16,
    height: 16,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  symbol: {
    fontSize: 9,
    fontWeight: '700',
    lineHeight: 12,
  },
  label: {
    fontSize: TOKENS.font.xs,
  },
});
