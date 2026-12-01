import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createNews, listManagedNews, type NewsArticle } from '@/lib/news/api';

// Keep article creation and newsroom management in a secondary profile destination.
export default function NewsroomScreen() {
  const router = useRouter();
  const [posts, setPosts] = useState<NewsArticle[]>([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Load the author's drafts and published stories for the secondary newsroom.
  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setPosts((await listManagedNews('all')).articles);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load newsroom stories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  // Save the new story in the requested publication state.
  async function saveStory(publish: boolean) {
    if (!title.trim() || !body.trim()) {
      Alert.alert('Add story details', 'Enter a headline and story text first.');
      return;
    }
    setSaving(true);
    try {
      await createNews({ title: title.trim(), content: body.trim(), excerpt: body.trim().slice(0, 160), language: 'en' }, publish);
      setTitle('');
      setBody('');
      await refresh();
      Alert.alert(publish ? 'Story published' : 'Draft saved');
    } catch (reason) {
      Alert.alert('Could not save story', reason instanceof Error ? reason.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <Stack.Screen options={{ title: 'Newsroom' }} />
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backButton}><Text style={styles.backIcon}>‹</Text><Text style={styles.backLabel}>Profile</Text></Pressable>
        <Text style={styles.topTitle}>Newsroom</Text>
        <View style={styles.topSpacer} />
      </View>
      <FlatList
        data={posts}
        keyExtractor={(item) => item.slug}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={() => void refresh()}
        ListHeaderComponent={(
          <>
            <Text style={styles.kicker}>SECONDARY TOOLS</Text>
            <Text style={styles.heading}>Create a story</Text>
            <Text style={styles.subtitle}>Draft and publish articles for Neup.News.</Text>
            <View style={styles.composer}>
              <TextInput value={title} onChangeText={setTitle} placeholder="Story headline" placeholderTextColor="#9AA6A2" style={styles.titleInput} />
              <TextInput value={body} onChangeText={setBody} placeholder="Write your story…" placeholderTextColor="#9AA6A2" style={styles.bodyInput} multiline textAlignVertical="top" />
              <View style={styles.actions}>
                <Pressable disabled={saving} onPress={() => void saveStory(false)} style={styles.draftButton}><Text style={styles.draftText}>{saving ? 'Saving…' : 'Save draft'}</Text></Pressable>
                <Pressable disabled={saving} onPress={() => void saveStory(true)} style={styles.publishButton}><Text style={styles.publishText}>{saving ? 'Saving…' : 'Publish'}</Text></Pressable>
              </View>
            </View>
            <View style={styles.listHeading}><Text style={styles.sectionTitle}>Your stories</Text><Text style={styles.count}>{posts.length} TOTAL</Text></View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </>
        )}
        ListEmptyComponent={loading ? <ActivityIndicator color="#557D54" style={styles.loading} /> : <Text style={styles.empty}>Your stories will appear here.</Text>}
        renderItem={({ item }) => (
          <Pressable onPress={() => router.push(`/article/${encodeURIComponent(item.slug)}`)} style={styles.storyRow}>
            <View style={styles.storyCopy}><Text numberOfLines={2} style={styles.storyTitle}>{item.title}</Text><Text style={styles.storyStatus}>{item.status === 'published' ? 'Published' : 'Draft'} · {item.language.toUpperCase()}</Text></View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F6F7F9' },
  topBar: { height: 58, paddingHorizontal: 20, backgroundColor: '#FFFFFF', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backButton: { width: 72, flexDirection: 'row', alignItems: 'center', gap: 5 },
  backIcon: { color: '#173D35', fontSize: 30, lineHeight: 32, marginTop: -3 },
  backLabel: { color: '#52635C', fontSize: 12, fontWeight: '600' },
  topTitle: { color: '#173D35', fontSize: 15, fontWeight: '800' },
  topSpacer: { width: 72 },
  content: { padding: 20, paddingBottom: 34 },
  kicker: { color: '#78908A', fontSize: 10, fontWeight: '800', letterSpacing: 1.4, marginTop: 12 },
  heading: { color: '#173D35', fontSize: 27, fontWeight: '800', marginTop: 7 },
  subtitle: { color: '#70817C', fontSize: 13, marginTop: 6, marginBottom: 17 },
  composer: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 15, marginBottom: 25 },
  titleInput: { color: '#173D35', fontSize: 15, fontWeight: '700', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: '#EDF0EE' },
  bodyInput: { minHeight: 112, color: '#52635C', fontSize: 14, lineHeight: 21, paddingTop: 12 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 9, marginTop: 8 },
  draftButton: { paddingVertical: 11, paddingHorizontal: 13, borderRadius: 11, backgroundColor: '#F1F4F2' },
  draftText: { color: '#416B5A', fontSize: 12, fontWeight: '700' },
  publishButton: { paddingVertical: 11, paddingHorizontal: 15, borderRadius: 11, backgroundColor: '#D8F36A' },
  publishText: { color: '#173D35', fontSize: 12, fontWeight: '700' },
  listHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { color: '#173D35', fontSize: 17, fontWeight: '800' },
  count: { color: '#81918B', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  error: { color: '#A63E32', fontSize: 12, marginBottom: 10 },
  loading: { marginTop: 20 },
  empty: { color: '#81918B', fontSize: 12, textAlign: 'center', padding: 20 },
  storyRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, marginBottom: 9 },
  storyCopy: { flex: 1 },
  storyTitle: { color: '#27413A', fontSize: 13, lineHeight: 18, fontWeight: '700' },
  storyStatus: { color: '#81918B', fontSize: 10, marginTop: 5 },
  chevron: { color: '#9AA6A2', fontSize: 24, marginLeft: 8 },
});
