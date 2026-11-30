import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomNav from '@/components/bottom-nav';

// Provide the reader's following destination and explain its current state.
export default function FollowingScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <Stack.Screen options={{ title: 'Following' }} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>YOUR READING LIST</Text>
        <Text style={styles.heading}>Following</Text>
        <Text style={styles.subtitle}>Keep up with the people and topics you care about.</Text>
        <View style={styles.emptyCard}>
          <View style={styles.iconCircle}><Text style={styles.icon}>♡</Text></View>
          <Text style={styles.emptyTitle}>Build your feed</Text>
          <Text style={styles.emptyText}>Stories from followed authors and topics will show up here.</Text>
        </View>
      </ScrollView>
      <BottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F6F7F9' },
  content: { flexGrow: 1, padding: 22 },
  kicker: { color: '#78908A', fontSize: 10, fontWeight: '800', letterSpacing: 1.5, marginTop: 20 },
  heading: { color: '#173D35', fontSize: 30, fontWeight: '800', marginTop: 8 },
  subtitle: { color: '#70817C', fontSize: 14, lineHeight: 21, marginTop: 7 },
  emptyCard: { alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 20, padding: 26, marginTop: 34 },
  iconCircle: { width: 54, height: 54, borderRadius: 18, backgroundColor: '#EEF4E4', alignItems: 'center', justifyContent: 'center' },
  icon: { color: '#557D54', fontSize: 28 },
  emptyTitle: { color: '#27413A', fontSize: 17, fontWeight: '800', marginTop: 16 },
  emptyText: { color: '#81918B', fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 7 },
});
