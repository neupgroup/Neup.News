import { Pressable, StyleSheet, Text, View } from 'react-native';
import { usePathname, useRouter } from 'expo-router';

const ITEMS = [
  { label: 'Home', path: '/', icon: '⌂' },
  { label: 'Following', path: '/following', icon: '♡' },
  { label: 'Radio', path: '/radio', icon: '◖' },
  { label: 'Profile', path: '/profile', icon: '◉' },
];

// Keep primary reader navigation consistent across the main app screens.
export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <View style={styles.navigation}>
      {ITEMS.map((item) => {
        const selected = item.path === '/' ? pathname === '/' : pathname === item.path || pathname.startsWith(`${item.path}/`);
        return (
          <Pressable key={item.path} onPress={() => router.replace(item.path)} style={styles.item} accessibilityRole="button" accessibilityState={{ selected }}>
            <Text style={[styles.icon, selected && styles.active]}>{item.icon}</Text>
            <Text style={[styles.label, selected && styles.active]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  navigation: { height: 72, paddingHorizontal: 8, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#EDF0EE', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, paddingVertical: 8 },
  icon: { color: '#9AA6A2', fontSize: 21, lineHeight: 24 },
  label: { color: '#9AA6A2', fontSize: 10, fontWeight: '600' },
  active: { color: '#173D35', fontWeight: '800' },
});
