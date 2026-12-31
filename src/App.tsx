import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import BirthdayModal from './components/BirthdayModal';
import { getPalette } from './constants/theme';
import {
  importBirthdaysFromContacts,
  requestNotificationPermission,
  rescheduleBirthdayNotifications,
} from './data/birthdayService';
import {
  buildBirthdayMap,
  loadForeignHolidays,
  type DayContext,
} from './data/holidayService';
import {
  loadBirthdays,
  loadCountries,
  saveBirthdays,
  saveCountries,
} from './data/storage';
import BirthdaysScreen from './screens/BirthdaysScreen';
import CalendarScreen from './screens/CalendarScreen';
import SettingsScreen from './screens/SettingsScreen';
import type { Birthday, HolidayItem } from './types';
import { parseDate, shiftMonth, todayStr } from './utils/date';

type Tab = 'calendar' | 'birthdays' | 'settings';

export default function App() {
  const dark = useColorScheme() === 'dark';
  const palette = getPalette(dark);
  const today = todayStr();
  const initialDate = parseDate(today);

  const [tab, setTab] = useState<Tab>('calendar');
  const [year, setYear] = useState(initialDate.getFullYear());
  const [month, setMonth] = useState(initialDate.getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState(today);
  const [birthdays, setBirthdays] = useState<Birthday[]>([]);
  const [countries, setCountries] = useState<string[]>([]);
  const [foreignMap, setForeignMap] = useState<Record<string, HolidayItem[]>>({});
  const [loadedYears, setLoadedYears] = useState<number[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [notificationGranted, setNotificationGranted] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Birthday | null>(null);

  const ensureForeignYears = useCallback(
    async (years: number[], codes: string[], force = false) => {
      if (codes.length === 0) return;
      const targets = force ? years : years.filter((y) => !loadedYears.includes(y));
      if (targets.length === 0) return;
      setRefreshing(true);
      const results = await Promise.all(
        targets.map((y) => loadForeignHolidays(y, codes).then((m) => ({ y, m }))),
      );
      setForeignMap((prev) => {
        const next = { ...prev };
        for (const { m } of results) {
          for (const [date, items] of Object.entries(m)) {
            next[date] = [...(next[date] ?? []), ...items];
          }
        }
        return next;
      });
      setLoadedYears((prev) => [...new Set([...prev, ...targets])]);
      setRefreshing(false);
    },
    [loadedYears],
  );

  useEffect(() => {
    let alive = true;
    (async () => {
      const [storedBirthdays, storedCountries] = await Promise.all([
        loadBirthdays(),
        loadCountries(),
      ]);
      if (!alive) return;
      setBirthdays(storedBirthdays);
      setCountries(storedCountries);
      const granted = await requestNotificationPermission();
      if (!alive) return;
      setNotificationGranted(granted);
      await rescheduleBirthdayNotifications(storedBirthdays);
      await ensureForeignYears([initialDate.getFullYear(), initialDate.getFullYear() + 1], storedCountries);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const birthdayMap = useMemo(() => buildBirthdayMap(birthdays, year), [birthdays, year]);
  const dayCtx: DayContext = useMemo(
    () => ({ foreignMap, birthdayMap }),
    [foreignMap, birthdayMap],
  );

  const persistBirthdays = useCallback(async (next: Birthday[]) => {
    setBirthdays(next);
    await saveBirthdays(next);
    await rescheduleBirthdayNotifications(next);
  }, []);

  const handleSaveBirthday = (data: Omit<Birthday, 'id' | 'createdAt'>) => {
    if (editing) {
      const next = birthdays.map((b) => (b.id === editing.id ? { ...b, ...data } : b));
      void persistBirthdays(next);
    } else {
      const item: Birthday = {
        ...data,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: Date.now(),
      };
      void persistBirthdays([...birthdays, item]);
    }
    setModalVisible(false);
    setEditing(null);
  };

  const handleDeleteBirthday = (id: string) => {
    void persistBirthdays(birthdays.filter((b) => b.id !== id));
    setModalVisible(false);
    setEditing(null);
  };

  const handleImportContacts = async () => {
    try {
      const imported = await importBirthdaysFromContacts(birthdays);
      if (imported.length === 0) {
        Alert.alert('没有可导入的生日', '通讯录中没有带生日字段且尚未添加的新联系人。');
        return;
      }
      const now = Date.now();
      const added: Birthday[] = imported.map((item, idx) => ({
        ...item,
        id: `${now}-${idx}`,
        remindDaysBefore: 1,
        createdAt: now,
      }));
      await persistBirthdays([...birthdays, ...added]);
      Alert.alert('导入成功', `已从通讯录导入 ${added.length} 个生日。`);
    } catch {
      Alert.alert('导入失败', '无法读取通讯录，请检查系统权限设置。');
    }
  };

  const changeMonth = (delta: number) => {
    const [ny, nm] = shiftMonth(year, month, delta);
    setYear(ny);
    setMonth(nm);
    void ensureForeignYears([ny, ny + 1], countries);
  };

  const goToday = () => {
    const d = parseDate(today);
    setYear(d.getFullYear());
    setMonth(d.getMonth() + 1);
    setSelectedDate(today);
  };

  const toggleCountry = (code: string) => {
    const next = countries.includes(code)
      ? countries.filter((c) => c !== code)
      : [...countries, code];
    setCountries(next);
    void saveCountries(next);
    setForeignMap({});
    setLoadedYears([]);
    void ensureForeignYears([year, year + 1], next, true);
  };

  const handleRefresh = async () => {
    setForeignMap({});
    setLoadedYears([]);
    await ensureForeignYears([year, year + 1], countries, true);
  };

  const tabs: Array<{ key: Tab; label: string }> = [
    { key: 'calendar', label: '日历' },
    { key: 'birthdays', label: '生日' },
    { key: 'settings', label: '设置' },
  ];

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <SafeAreaView edges={['top', 'bottom']} style={[styles.root, { backgroundColor: palette.canvas }]}>
        {tab === 'calendar' && (
          <CalendarScreen
            year={year}
            month={month}
            today={today}
            selectedDate={selectedDate}
            ctx={dayCtx}
            dark={dark}
            onSelect={setSelectedDate}
            onPrev={() => changeMonth(-1)}
            onNext={() => changeMonth(1)}
            onToday={goToday}
          />
        )}
        {tab === 'birthdays' && (
          <BirthdaysScreen
            birthdays={birthdays}
            dark={dark}
            onAdd={() => {
              setEditing(null);
              setModalVisible(true);
            }}
            onEdit={(b) => {
              setEditing(b);
              setModalVisible(true);
            }}
            onImport={() => void handleImportContacts()}
          />
        )}
        {tab === 'settings' && (
          <SettingsScreen
            countries={countries}
            dark={dark}
            notificationGranted={notificationGranted}
            refreshing={refreshing}
            onToggleCountry={toggleCountry}
            onRefresh={() => void handleRefresh()}
          />
        )}

        <View style={[styles.tabBar, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          {tabs.map((t) => {
            const active = tab === t.key;
            return (
              <TouchableOpacity
                key={t.key}
                onPress={() => setTab(t.key)}
                style={styles.tabBtn}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
              >
                {active ? (
                  <View style={[styles.tabIndicator, { backgroundColor: palette.accent }]} />
                ) : (
                  <View style={styles.tabIndicatorSpacer} />
                )}
                <Text
                  style={[
                    styles.tabText,
                    { color: active ? palette.accent : palette.secondary, fontWeight: active ? '700' : '500' },
                  ]}
                >
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <BirthdayModal
          visible={modalVisible}
          editing={editing}
          dark={dark}
          onClose={() => {
            setModalVisible(false);
            setEditing(null);
          }}
          onSave={handleSaveBirthday}
          onDelete={handleDeleteBirthday}
        />
      </SafeAreaView>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingBottom: 4,
  },
  tabBtn: {
    flex: 1,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  tabIndicator: {
    width: 24,
    height: 3,
    borderRadius: 2,
  },
  tabIndicatorSpacer: {
    height: 3,
  },
  tabText: { fontSize: 13 },
});
