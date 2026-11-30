import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomNav from '@/components/bottom-nav';

// Show the current newsroom identity and common publishing destinations.
export default function ProfileScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <Stack.Screen options={{ title: 'Profile' }} />
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityRole="button" accessibilityLabel="Go back">
          <Text style={styles.backIcon}>‹</Text>
          <Text style={styles.backLabel}>Back</Text>
        </Pressable>
        <Text style={styles.topTitle}>Profile</Text>
        <View style={styles.topSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.kicker}>YOUR ACCOUNT</Text>
        <Text style={styles.heading}>Newsroom profile</Text>
        <Text style={styles.subtitle}>Your Neup.News publishing workspace.</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}><Text style={styles.avatarLetter}>N</Text></View>
          <View style={styles.profileCopy}>
            <Text style={styles.displayName}>Neup.News</Text>
            <Text style={styles.role}>Newsroom editor</Text>
          </View>
          <View style={styles.activeBadge}><View style={styles.activeDot} /><Text style={styles.activeText}>ACTIVE</Text></View>
        </View>

        <Text style={styles.sectionTitle}>Publishing</Text>
        <View style={styles.menuCard}>
          <Pressable onPress={() => router.push('/newsroom')} style={styles.menuRow} accessibilityRole="button">
            <View style={styles.menuIconBox}><Text style={styles.menuIcon}>▤</Text></View>
            <View style={styles.menuCopy}><Text style={styles.menuTitle}>Your stories</Text><Text style={styles.menuDescription}>Manage drafts and published articles</Text></View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
          <View style={styles.rowDivider} />
          <Pressable onPress={() => router.push('/newsroom')} style={styles.menuRow} accessibilityRole="button">
            <View style={styles.menuIconBox}><Text style={styles.menuIcon}>＋</Text></View>
            <View style={styles.menuCopy}><Text style={styles.menuTitle}>Create a story</Text><Text style={styles.menuDescription}>Write and publish a new article</Text></View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoIcon}><Text style={styles.infoIconText}>i</Text></View>
          <View style={styles.infoCopy}>
            <Text style={styles.infoTitle}>Profile details</Text>
            <Text style={styles.infoDescription}>Account details are managed by your Neup.News workspace.</Text>
          </View>
        </View>

        <Text style={styles.version}>NEUP.NEWS · NEWSROOM</Text>
      </ScrollView>
      <BottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F6F7F9' },
  topBar: { height: 58, paddingHorizontal: 20, backgroundColor: '#FFFFFF', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#F0F2F1' },
  backButton: { width: 72, flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8 },
  backIcon: { color: '#173D35', fontSize: 31, lineHeight: 32, marginTop: -3 },
  backLabel: { color: '#52635C', fontSize: 13, fontWeight: '600' },
  topTitle: { color: '#173D35', fontSize: 15, fontWeight: '800' },
  topSpacer: { width: 72 },
  content: { padding: 20, paddingBottom: 38 },
  kicker: { color: '#78908A', fontSize: 10, fontWeight: '800', letterSpacing: 1.5, marginTop: 16 },
  heading: { color: '#173D35', fontSize: 28, lineHeight: 35, fontWeight: '800', marginTop: 7 },
  subtitle: { color: '#70817C', fontSize: 14, lineHeight: 20, marginTop: 6, marginBottom: 23 },
  profileCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', padding: 16, borderRadius: 18, marginBottom: 27 },
  avatar: { width: 54, height: 54, borderRadius: 18, backgroundColor: '#173D35', alignItems: 'center', justifyContent: 'center' },
  avatarLetter: { color: '#D8F36A', fontSize: 27, fontWeight: '800' },
  profileCopy: { flex: 1, marginLeft: 13 },
  displayName: { color: '#27413A', fontSize: 15, fontWeight: '800' },
  role: { color: '#81918B', fontSize: 12, marginTop: 5 },
  activeBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#EFF7EA', borderRadius: 12, paddingVertical: 6, paddingHorizontal: 8 },
  activeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#56A477' },
  activeText: { color: '#557D54', fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  sectionTitle: { color: '#27413A', fontSize: 16, fontWeight: '800', marginBottom: 11 },
  menuCard: { backgroundColor: '#FFFFFF', borderRadius: 18, paddingHorizontal: 14, marginBottom: 18 },
  menuRow: { minHeight: 76, flexDirection: 'row', alignItems: 'center' },
  menuIconBox: { width: 39, height: 39, borderRadius: 12, backgroundColor: '#EEF4E4', alignItems: 'center', justifyContent: 'center' },
  menuIcon: { color: '#557D54', fontSize: 19, fontWeight: '700' },
  menuCopy: { flex: 1, marginLeft: 11 },
  menuTitle: { color: '#27413A', fontSize: 13, fontWeight: '700' },
  menuDescription: { color: '#81918B', fontSize: 11, marginTop: 4 },
  chevron: { color: '#9AA6A2', fontSize: 25, marginLeft: 8 },
  rowDivider: { height: 1, backgroundColor: '#F0F2F1', marginLeft: 50 },
  infoCard: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#FFFFFF', borderRadius: 16, padding: 15, marginTop: 2 },
  infoIcon: { width: 23, height: 23, borderRadius: 12, backgroundColor: '#EEF4E4', alignItems: 'center', justifyContent: 'center' },
  infoIconText: { color: '#557D54', fontSize: 14, fontWeight: '800' },
  infoCopy: { flex: 1, marginLeft: 10 },
  infoTitle: { color: '#27413A', fontSize: 12, fontWeight: '700' },
  infoDescription: { color: '#81918B', fontSize: 11, lineHeight: 17, marginTop: 4 },
  version: { color: '#A5AFAB', fontSize: 9, fontWeight: '700', letterSpacing: 1.1, textAlign: 'center', marginTop: 32 },
});
