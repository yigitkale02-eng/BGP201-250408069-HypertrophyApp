import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Tabs } from 'expo-router/js-tabs';
import { View, useWindowDimensions } from 'react-native';
import { C, F, S } from '../constants/theme';
import { Icon, type IconName } from '../components/Ui';
const NAV: { name: string; title: string; icon: IconName; active: IconName }[] = [
  { name: 'progress', title: 'Gelişim', icon: 'analytics-outline', active: 'analytics' },
  { name: 'programs', title: 'Programlar', icon: 'reader-outline', active: 'reader' },
  { name: 'calendar', title: 'Takvim', icon: 'calendar-outline', active: 'calendar' },
  { name: 'index', title: 'Egzersizler', icon: 'barbell-outline', active: 'barbell' },
  { name: 'profile', title: 'Profil', icon: 'person-outline', active: 'person' },
];
export default function TabNavigator() {
  const insets = useSafeAreaInsets(),
    { width } = useWindowDimensions();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.red,
        tabBarInactiveTintColor: C.muted,
        tabBarStyle: {
          backgroundColor: C.panel,
          borderTopColor: C.raised,
          height: 62 + insets.bottom,
          paddingBottom: insets.bottom + 7,
          paddingTop: 5,
        },
        tabBarLabelStyle: { fontFamily: F.body, fontSize: Math.min(S.tiny, width / 38), letterSpacing: -0.15 },
        sceneStyle: { backgroundColor: C.bg },
      }}
    >
      {NAV.map((item) => (
        <Tabs.Screen
          key={item.name}
          name={item.name}
          options={{
            title: item.title,
            tabBarIcon: ({ focused }) => (
              <View style={item.name === 'index' ? { transform: [{ rotate: '-40deg' }] } : {}}>
                <Icon name={focused ? item.active : item.icon} size={24} color={focused ? C.red : C.muted} />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
