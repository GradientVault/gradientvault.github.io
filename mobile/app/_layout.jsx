import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { theme } from '../src/ui/theme.js';

const tabs = [
  ['index', 'Generate', 'color-palette-outline'],
  ['photo', 'Photo', 'camera-outline'],
  ['contrast', 'Contrast', 'contrast-outline'],
  ['saved', 'Saved', 'bookmark-outline'],
];

export default function Layout() {
  return (
    <SafeAreaView edges={['left', 'right']} style={{ flex: 1, backgroundColor: theme.bg }}>
      <StatusBar style="light" />
      <Tabs screenOptions={{
        headerStyle: { backgroundColor: theme.bg },
        headerTintColor: theme.text,
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: theme.bg },
        tabBarStyle: { backgroundColor: theme.bg, borderTopColor: theme.line },
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: theme.dim,
      }}>
        {tabs.map(([name, title, icon]) => (
          <Tabs.Screen key={name} name={name} options={{
            title,
            tabBarIcon: ({ color, size }) => <Ionicons name={icon} color={color} size={size} />,
          }} />
        ))}
      </Tabs>
    </SafeAreaView>
  );
}
