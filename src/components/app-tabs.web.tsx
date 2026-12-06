import { Stack, router, usePathname } from 'expo-router';
import { Pressable, View, Text, StyleSheet } from 'react-native';

const tabs = [
  { label: 'Home', mark: '⌂', path: '/' },
  { label: 'Explore', mark: '✧', path: '/explore' },
  { label: 'Mass', mark: '✝', path: '/mass' },
  { label: 'Prayers', mark: '◉', path: '/prayers' },
  { label: 'Calendar', mark: '▦', path: '/calendar' },
  { label: 'Support', mark: '♡', path: '/support' },
  { label: 'Profile', mark: '○', path: '/profile' },
];

export default function AppTabs() {
  const pathname = usePathname();
  return (
    <View style={styles.container}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#F8F4EE' } }} />
      <View style={styles.navigation}>
        <View style={styles.innerContainer}>
          {tabs.map((tab) => {
            const active = tab.path === '/' ? pathname === '/' : pathname === tab.path || pathname.startsWith(`${tab.path}/`);
            return (
              <Pressable key={tab.path} onPress={() => router.push(tab.path as never)} accessibilityRole="button" accessibilityState={{ selected: active }} style={[styles.tabButton, active && styles.activeTab]}>
                <Text style={[styles.tabMark, active && styles.activeMark]}>{tab.mark}</Text>
                <Text style={[styles.tabText, active && styles.activeText]}>{tab.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, minHeight: '100%', backgroundColor: '#F8F4EE' },
  navigation: { position: 'absolute', bottom: 12, left: 0, right: 0, width: '100%', paddingHorizontal: 16, alignItems: 'center' },
  innerContainer: { width: '100%', maxWidth: 920, backgroundColor: 'rgba(255,255,255,0.97)', borderColor: '#E7DDD2', borderWidth: 1, borderRadius: 21, padding: 7, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 4, elevation: 10, shadowColor: '#29141D', shadowOpacity: 0.12, shadowRadius: 22, shadowOffset: { width: 0, height: 7 } },
  tabButton: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, paddingHorizontal: 3, borderRadius: 14, gap: 2 },
  activeTab: { backgroundColor: '#641D32' },
  tabMark: { color: '#B58B55', fontSize: 15, lineHeight: 18 },
  activeMark: { color: '#F0D6A9' },
  tabText: { color: '#756B68', fontSize: 10, fontWeight: '800', textAlign: 'center' },
  activeText: { color: '#FFFFFF' },
});
