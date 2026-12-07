import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { StoreProvider, useStore } from './src/store';
import { colors } from './src/components/ui';
import HomeScreen from './src/screens/HomeScreen';
import FuelScreen from './src/screens/FuelScreen';
import RideScreen from './src/screens/RideScreen';
import HealthScreen from './src/screens/HealthScreen';
import BikeSetupScreen from './src/screens/BikeSetupScreen';

const TABS = [
  { id: 'home', label: 'Home', icon: '⌂' },
  { id: 'fuel', label: 'Fuel', icon: '⛽' },
  { id: 'ride', label: 'Ride', icon: '◉' },
  { id: 'health', label: 'Health', icon: '✚' },
];

function Main() {
  const { ready, profile, tracker } = useStore();
  const [tab, setTab] = useState('home');
  const [editingBike, setEditingBike] = useState(false);

  if (!ready) {
    return (
      <View style={[s.fill, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (!profile || editingBike) {
    return <BikeSetupScreen onDone={() => setEditingBike(false)} />;
  }

  let screen;
  if (tab === 'fuel') screen = <FuelScreen />;
  else if (tab === 'ride') screen = <RideScreen />;
  else if (tab === 'health') screen = <HealthScreen />;
  else screen = <HomeScreen go={setTab} editBike={() => setEditingBike(true)} />;

  return (
    <View style={s.fill}>
      <View style={s.header}>
        <Text style={s.brand}>
          Mile<Text style={{ color: colors.accent }}>Mate</Text>
        </Text>
        {tracker.active ? <Text style={s.live}>● LIVE</Text> : null}
      </View>
      <View style={s.fill}>{screen}</View>
      <View style={s.tabBar} accessibilityRole="tablist">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <Pressable
              key={t.id}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => setTab(t.id)}
              style={s.tab}
            >
              <Text style={[s.tabIcon, active && { color: colors.accent }]}>{t.icon}</Text>
              <Text style={[s.tabLabel, active && { color: colors.accent }]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <SafeAreaView style={s.fill} edges={['top', 'bottom']}>
          <StatusBar style="light" />
          <Main />
        </SafeAreaView>
      </StoreProvider>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  brand: { color: colors.text, fontSize: 22, fontWeight: '900' },
  live: { color: colors.bad, fontWeight: '800' },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.card,
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 8 },
  tabIcon: { color: colors.muted, fontSize: 20 },
  tabLabel: { color: colors.muted, fontSize: 12, fontWeight: '700' },
});
