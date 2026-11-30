import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import theme from '@base/theme.json';
import { createNews, deleteNews, listManagedNews, type NewsPost } from '@/lib/news/api';

type FeedStatus = 'all' | 'published' | 'draft';

// Format timestamps for the newsroom list.
function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(value));
}

// Render the compact news management dashboard and quick-create form.
export default function NewsManagementScreen() {
  const [status, setStatus] = useState<FeedStatus>('all');
  const [posts, setPosts] = useState<NewsPost[]>([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try { setPosts((await listManagedNews(status)).posts); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not load stories.'); }
    finally { setLoading(false); }
  }, [status]);

  useEffect(() => { void refresh(); }, [refresh]);

  // Create a story from the quick composer and refresh the current feed.
  async function submitStory(publish: boolean) {
    if (!title.trim() || !body.trim()) { Alert.alert('Add story details', 'Enter a headline and story text first.'); return; }
    setSaving(true);
    try {
      await createNews({ title: title.trim(), post: body.trim(), description: body.trim().slice(0, 160), category: 'General' }, publish);
      setTitle(''); setBody('');
      await refresh();
    } catch (reason) { Alert.alert('Could not save story', reason instanceof Error ? reason.message : 'Please try again.'); }
    finally { setSaving(false); }
  }

  // Ask for confirmation before deleting a story from the site.
  function confirmDelete(post: NewsPost) {
    Alert.alert('Delete story?', `“${post.title}” will be removed.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { try { await deleteNews(post.id); await refresh(); } catch (reason) { Alert.alert('Could not delete', reason instanceof Error ? reason.message : 'Please try again.'); } } },
    ]);
  }

  return <SafeAreaView style={styles.safe}>
    <FlatList
      data={posts}
      keyExtractor={(item) => item.id}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={theme.primary[700]} />}
      contentContainerStyle={styles.content}
      ListHeaderComponent={<>
        <View style={styles.topline}><View><Text style={styles.kicker}>NEUP NEWSROOM</Text><Text style={styles.heading}>Your stories</Text></View><View style={styles.avatar}><Text style={styles.avatarText}>N</Text></View></View>
        <View style={styles.metrics}><View style={styles.metric}><Text style={styles.metricNumber}>{posts.length}</Text><Text style={styles.metricLabel}>Showing</Text></View><View style={styles.metricDivider}/><View style={styles.metric}><Text style={styles.metricNumber}>{posts.filter((post) => post.publishedOn).length}</Text><Text style={styles.metricLabel}>Published</Text></View><View style={styles.metricDivider}/><View style={styles.metric}><Text style={styles.metricNumber}>{posts.filter((post) => !post.publishedOn).length}</Text><Text style={styles.metricLabel}>Drafts</Text></View></View>
        <View style={styles.composer}><View style={styles.composerHeading}><Text style={styles.sectionTitle}>Write a story</Text><Text style={styles.composerNote}>QUICK DRAFT</Text></View><TextInput value={title} onChangeText={setTitle} placeholder="Give your story a headline" placeholderTextColor={theme.neutral[400]} style={styles.titleInput}/><TextInput value={body} onChangeText={setBody} placeholder="Start with the most important detail…" placeholderTextColor={theme.neutral[400]} style={styles.bodyInput} multiline textAlignVertical="top"/><View style={styles.actions}><Pressable disabled={saving} onPress={() => void submitStory(false)} style={styles.secondaryButton}><Text style={styles.secondaryText}>{saving ? 'Saving…' : 'Save draft'}</Text></Pressable><Pressable disabled={saving} onPress={() => void submitStory(true)} style={styles.primaryButton}><Text style={styles.primaryText}>Publish story ↗</Text></Pressable></View></View>
        <View style={styles.feedHeader}><Text style={styles.sectionTitle}>Recent stories</Text><Text style={styles.feedCount}>{posts.length} ARTICLES</Text></View>
        <View style={styles.filters}>{(['all', 'published', 'draft'] as FeedStatus[]).map((value) => <Pressable key={value} onPress={() => setStatus(value)} style={[styles.filter, status === value && styles.activeFilter]}><Text style={[styles.filterText, status === value && styles.activeFilterText]}>{value === 'all' ? 'All stories' : value === 'published' ? 'Published' : 'Drafts'}</Text></Pressable>)}</View>
        {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text><Pressable onPress={() => void refresh()}><Text style={styles.retry}>Try again</Text></Pressable></View> : null}
      </>}
      ListEmptyComponent={loading ? <ActivityIndicator color={theme.primary[700]} style={{ marginTop: 30 }}/> : <Text style={styles.empty}>Nothing here yet. Start with a quick draft above.</Text>}
      renderItem={({ item }) => <Pressable onLongPress={() => confirmDelete(item)} style={styles.storyCard}>
        {item.coverImage ? <Image source={{ uri: item.coverImage }} style={styles.cover}/> : <View style={styles.coverPlaceholder}><Text style={styles.coverMark}>N</Text></View>}
        <View style={styles.storyDetails}><View style={styles.storyMeta}><Text style={styles.category}>{item.category.toUpperCase()}</Text><View style={[styles.statusDot, item.publishedOn ? styles.publishedDot : styles.draftDot]}/><Text style={styles.statusText}>{item.publishedOn ? 'Published' : 'Draft'}</Text></View><Text numberOfLines={2} style={styles.storyTitle}>{item.title}</Text><Text numberOfLines={1} style={styles.description}>{item.description || item.post}</Text><View style={styles.storyFooter}><Text style={styles.date}>{formatDate(item.publishedOn ?? item.createdOn)}</Text><Text style={styles.views}>◉  {item.views.toLocaleString()} views</Text></View></View>
      </Pressable>}
    />
  </SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: '#F6F7F5' }, content: { paddingHorizontal: 22, paddingBottom: 38 }, topline: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 18, paddingBottom: 22 }, kicker: { color: '#7B8E87', fontSize: 10, letterSpacing: 2, fontWeight: '700' }, heading: { color: '#173D35', fontSize: 30, fontWeight: '700', letterSpacing: -1.2, marginTop: 4 }, avatar: { width: 42, height: 42, borderRadius: 15, backgroundColor: '#E7EEE9', alignItems: 'center', justifyContent: 'center' }, avatarText: { color: '#2C6656', fontSize: 17, fontWeight: '700' }, metrics: { backgroundColor: '#173D35', borderRadius: 18, padding: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', marginBottom: 24 }, metric: { alignItems: 'center', flex: 1 }, metricNumber: { color: '#FFFFFF', fontSize: 22, fontWeight: '700' }, metricLabel: { color: '#B9CBC4', fontSize: 11, marginTop: 3 }, metricDivider: { width: 1, height: 30, backgroundColor: '#43665C' }, composer: { backgroundColor: '#FFFFFF', borderRadius: 18, borderWidth: 1, borderColor: '#E8ECE9', padding: 17, marginBottom: 28 }, composerHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }, sectionTitle: { color: '#173D35', fontSize: 18, fontWeight: '700', letterSpacing: -0.4 }, composerNote: { color: '#87968F', fontSize: 9, letterSpacing: 1.2, fontWeight: '700' }, titleInput: { color: '#173D35', fontSize: 16, fontWeight: '600', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: '#EEF1EF' }, bodyInput: { minHeight: 88, color: '#52625C', fontSize: 14, lineHeight: 21, paddingTop: 12 }, actions: { flexDirection: 'row', gap: 9, justifyContent: 'flex-end', marginTop: 8 }, secondaryButton: { paddingVertical: 11, paddingHorizontal: 14, borderRadius: 11, backgroundColor: '#F1F4F2' }, secondaryText: { color: '#426359', fontSize: 12, fontWeight: '700' }, primaryButton: { paddingVertical: 11, paddingHorizontal: 15, borderRadius: 11, backgroundColor: '#D9ED78' }, primaryText: { color: '#193C32', fontSize: 12, fontWeight: '700' }, feedHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 13 }, feedCount: { color: '#84928C', fontSize: 9, letterSpacing: 1.2, fontWeight: '700' }, filters: { flexDirection: 'row', gap: 8, marginBottom: 13 }, filter: { borderRadius: 20, backgroundColor: '#ECEFED', paddingVertical: 8, paddingHorizontal: 13 }, activeFilter: { backgroundColor: '#173D35' }, filterText: { color: '#6E7C76', fontSize: 11, fontWeight: '600' }, activeFilterText: { color: '#FFFFFF' }, errorBox: { backgroundColor: '#FFF1EF', borderRadius: 12, padding: 14, marginBottom: 12 }, errorText: { color: '#A63E32', fontSize: 12, lineHeight: 18 }, retry: { color: '#173D35', fontSize: 12, fontWeight: '700', marginTop: 8 }, empty: { textAlign: 'center', color: '#82908A', padding: 28, fontSize: 13 }, storyCard: { flexDirection: 'row', gap: 13, padding: 12, backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#E9EDEA', marginBottom: 10 }, cover: { width: 84, height: 96, borderRadius: 11, backgroundColor: '#E7EEE9' }, coverPlaceholder: { width: 84, height: 96, borderRadius: 11, backgroundColor: '#E9F0EC', alignItems: 'center', justifyContent: 'center' }, coverMark: { color: '#628476', fontSize: 24, fontWeight: '700' }, storyDetails: { flex: 1, justifyContent: 'center' }, storyMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }, category: { color: '#688478', fontSize: 9, fontWeight: '700', letterSpacing: 1 }, statusDot: { width: 5, height: 5, borderRadius: 3, marginLeft: 4 }, publishedDot: { backgroundColor: '#56A477' }, draftDot: { backgroundColor: '#E2A944' }, statusText: { color: '#84918B', fontSize: 9 }, storyTitle: { color: '#193D34', fontSize: 14, lineHeight: 19, fontWeight: '700' }, description: { color: '#87928D', fontSize: 11, marginTop: 4 }, storyFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }, date: { color: '#95A19C', fontSize: 10 }, views: { color: '#71837A', fontSize: 10 } });
