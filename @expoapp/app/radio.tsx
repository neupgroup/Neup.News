import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomNav from '@/components/bottom-nav';

// Present the radio destination for future audio news programming.
export default function RadioScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <Stack.Screen options={{ title: 'Radio' }} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>LISTEN ON THE GO</Text>
        <Text style={styles.heading}>Neup Radio</Text>
        <Text style={styles.subtitle}>News, conversations, and stories in audio.</Text>
        <View style={styles.playerCard}>
          <View style={styles.artwork}><Text style={styles.artworkLetter}>N</Text></View>
          <Text style={styles.liveLabel}>NEUP RADIO</Text>
          <Text style={styles.playerTitle}>Your audio briefings are on the way</Text>
          <Text style={styles.playerDescription}>Audio programming will be available here soon.</Text>
          <View style={styles.playButton}><Text style={styles.playIcon}>▶</Text></View>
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
  playerCard: { alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 22, padding: 26, marginTop: 32 },
  artwork: { width: 154, height: 154, borderRadius: 28, backgroundColor: '#173D35', alignItems: 'center', justifyContent: 'center' },
  artworkLetter: { color: '#D8F36A', fontSize: 92, fontWeight: '800' },
  liveLabel: { color: '#557D54', fontSize: 10, fontWeight: '800', letterSpacing: 1.5, marginTop: 24 },
  playerTitle: { color: '#27413A', fontSize: 18, lineHeight: 24, fontWeight: '800', textAlign: 'center', marginTop: 8 },
  playerDescription: { color: '#81918B', fontSize: 12, textAlign: 'center', marginTop: 7 },
  playButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#D8F36A', alignItems: 'center', justifyContent: 'center', marginTop: 22 },
  playIcon: { color: '#173D35', fontSize: 16, marginLeft: 3 },
});
