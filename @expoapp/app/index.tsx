import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import theme from '@base/theme.json';
import { createNews, deleteNews, listManagedNews, type NewsPost } from '@/lib/news/api';

type FeedStatus = 'all' | 'published' | 'draft';

const FEED_TABS: Array<{ value: FeedStatus; label: string; icon: string }> = [
  { value: 'all', label: 'Stories', icon: '⌂' },
  { value: 'draft', label: 'Drafts', icon: '▤' },
  { value: 'published', label: 'Published', icon: '◉' },
];

// Format an article date in the reader's local timezone.
function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(value));
}

// Show a branded news mark when an article has no cover image.
function StoryCover({ image, category }: { image?: string; category: string }) {
  if (image) return <Image source={{ uri: image }} style={styles.storyCover} />;

  return (
    <View style={styles.storyCoverPlaceholder}>
      <View style={styles.coverBrandMark}><Text style={styles.coverBrandLetter}>N</Text></View>
      <Text style={styles.coverCategory}>{category.toUpperCase()}</Text>
    </View>
  );
}

// Display an article using the reference app's full-width image card pattern.
function StoryCard({ post, onDelete }: { post: NewsPost; onDelete: (post: NewsPost) => void }) {
  const isPublished = Boolean(post.publishedOn);

  return (
    <Pressable onPress={() => router.push(`/article/${encodeURIComponent(post.id)}`)} onLongPress={() => onDelete(post)} style={styles.storyCard} accessibilityRole="button" accessibilityLabel={`Read ${post.title}. Long press to delete.`}>
      <StoryCover image={post.coverImage} category={post.category} />
      <View style={styles.storyContent}>
        <View style={styles.storyEyebrowRow}>
          <Text style={styles.storyCategory}>{post.category.toUpperCase()}</Text>
          <View style={[styles.statusDot, isPublished ? styles.publishedDot : styles.draftDot]} />
          <Text style={styles.statusText}>{isPublished ? 'Published' : 'Draft'}</Text>
        </View>
        <Text numberOfLines={2} style={styles.storyTitle}>{post.title}</Text>
        <Text numberOfLines={2} style={styles.storyDescription}>{post.description || post.post}</Text>
        <View style={styles.storyFooter}>
          <Text style={styles.storyDate}>{formatDate(post.publishedOn ?? post.createdOn)}</Text>
          <Text style={styles.storyViews}>◉  {post.views.toLocaleString()} views</Text>
        </View>
      </View>
    </Pressable>
  );
}

// Render the news management home screen with NeupEstate's shared visual language.
export default function NewsManagementScreen() {
  const [status, setStatus] = useState<FeedStatus>('all');
  const [posts, setPosts] = useState<NewsPost[]>([]);
  const [search, setSearch] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showComposer, setShowComposer] = useState(false);
  const [error, setError] = useState('');

  const visiblePosts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return posts;
    return posts.filter((post) => `${post.title} ${post.description} ${post.category} ${post.tags.join(' ')}`.toLocaleLowerCase().includes(query));
  }, [posts, search]);

  // Load the selected status feed and expose API errors in the screen.
  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setPosts((await listManagedNews(status)).posts);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load stories.');
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => { void refresh(); }, [refresh]);

  // Save a story as a draft or publish it, then return to the feed.
  async function submitStory(publish: boolean) {
    if (!title.trim() || !body.trim()) {
      Alert.alert('Add story details', 'Enter a headline and story text first.');
      return;
    }

    setSaving(true);
    try {
      await createNews({ title: title.trim(), post: body.trim(), description: body.trim().slice(0, 160), category: 'General' }, publish);
      setTitle('');
      setBody('');
      setShowComposer(false);
      if ((publish && status === 'published') || (!publish && status === 'draft') || status === 'all') await refresh();
      else setStatus(publish ? 'published' : 'draft');
    } catch (reason) {
      Alert.alert('Could not save story', reason instanceof Error ? reason.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  }

  // Confirm before removing an article from the site.
  function confirmDelete(post: NewsPost) {
    Alert.alert('Delete story?', `“${post.title}” will be removed.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteNews(post.id);
            await refresh();
          } catch (reason) {
            Alert.alert('Could not delete', reason instanceof Error ? reason.message : 'Please try again.');
          }
        },
      },
    ]);
  }

  // Open the inline story editor from the prominent create action.
  function openComposer() {
    setShowComposer((current) => !current);
    setSearch('');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.appHeader}>
        <View style={styles.brand}>
          <View style={styles.brandMark}><Text style={styles.brandLetter}>N</Text></View>
          <Text style={styles.brandName}>Neup.News</Text>
        </View>
        <Pressable style={styles.avatar} accessibilityLabel="Newsroom profile">
          <Text style={styles.avatarText}>N</Text>
        </Pressable>
      </View>

      <FlatList
        data={visiblePosts}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={theme.primary[700]} colors={[theme.primary[700]]} />}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={(
          <>
            <Text style={styles.kicker}>YOUR NEWSROOM</Text>
            <Text style={styles.heading}>Stories worth sharing</Text>
            <Text style={styles.subtitle}>Create, edit, and publish your latest stories.</Text>

            <View style={styles.searchBox}>
              <Text style={styles.searchIcon}>⌕</Text>
              <TextInput value={search} onChangeText={setSearch} placeholder="Search stories or categories" placeholderTextColor="#9AA6A2" style={styles.searchInput} returnKeyType="search" />
              {search ? <Pressable onPress={() => setSearch('')} accessibilityLabel="Clear search"><Text style={styles.clearSearch}>×</Text></Pressable> : <Text style={styles.searchHint}>☷</Text>}
            </View>

            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>{status === 'draft' ? 'Your drafts' : status === 'published' ? 'Published stories' : 'Recent stories'}</Text>
              <Text style={styles.articleCount}>{visiblePosts.length} ARTICLES</Text>
            </View>

            {showComposer ? (
              <View style={styles.composer}>
                <View style={styles.composerHeading}>
                  <Text style={styles.composerTitle}>New story</Text>
                  <Pressable onPress={() => setShowComposer(false)} accessibilityLabel="Close editor"><Text style={styles.closeComposer}>×</Text></Pressable>
                </View>
                <TextInput value={title} onChangeText={setTitle} placeholder="Give your story a headline" placeholderTextColor="#9AA6A2" style={styles.titleInput} />
                <TextInput value={body} onChangeText={setBody} placeholder="Start with the most important detail…" placeholderTextColor="#9AA6A2" style={styles.bodyInput} multiline textAlignVertical="top" />
                <View style={styles.composerActions}>
                  <Pressable disabled={saving} onPress={() => void submitStory(false)} style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>{saving ? 'Saving…' : 'Save draft'}</Text></Pressable>
                  <Pressable disabled={saving} onPress={() => void submitStory(true)} style={styles.publishButton}><Text style={styles.publishButtonText}>{saving ? 'Saving…' : 'Publish story  ↗'}</Text></Pressable>
                </View>
              </View>
            ) : null}

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
                <Pressable onPress={() => void refresh()}><Text style={styles.retryText}>Try again</Text></Pressable>
              </View>
            ) : null}
          </>
        )}
        ListEmptyComponent={loading ? <ActivityIndicator color={theme.primary[700]} style={styles.loading} /> : <Text style={styles.emptyState}>{search ? 'No stories match your search.' : 'No stories here yet. Tap + to create one.'}</Text>}
        renderItem={({ item }) => <StoryCard post={item} onDelete={confirmDelete} />}
      />

      <View style={styles.bottomNavigation}>
        {FEED_TABS.slice(0, 2).map((tab) => (
          <Pressable key={tab.value} onPress={() => { setStatus(tab.value); setShowComposer(false); }} style={styles.navigationItem} accessibilityRole="button" accessibilityState={{ selected: status === tab.value }}>
            <Text style={[styles.navigationIcon, status === tab.value && styles.navigationActive]}>{tab.icon}</Text>
            <Text style={[styles.navigationLabel, status === tab.value && styles.navigationActive]}>{tab.label}</Text>
          </Pressable>
        ))}
        <Pressable onPress={openComposer} style={styles.createNavigation} accessibilityRole="button" accessibilityLabel="Create a story">
          <Text style={styles.createNavigationPlus}>{showComposer ? '×' : '+'}</Text>
        </Pressable>
        <Pressable onPress={() => { setStatus(FEED_TABS[2].value); setShowComposer(false); }} style={styles.navigationItem} accessibilityRole="button" accessibilityState={{ selected: status === FEED_TABS[2].value }}>
          <Text style={[styles.navigationIcon, status === FEED_TABS[2].value && styles.navigationActive]}>{FEED_TABS[2].icon}</Text>
          <Text style={[styles.navigationLabel, status === FEED_TABS[2].value && styles.navigationActive]}>{FEED_TABS[2].label}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F6F7F9' },
  appHeader: { height: 68, paddingHorizontal: 20, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  brandMark: { width: 34, height: 34, borderRadius: 9, backgroundColor: '#173D35', alignItems: 'center', justifyContent: 'center' },
  brandLetter: { color: '#D8F36A', fontSize: 19, fontWeight: '800' },
  brandName: { color: '#173D35', fontSize: 19, fontWeight: '700' },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#E5EDDF', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#173D35', fontSize: 13, fontWeight: '700' },
  content: { padding: 20, paddingBottom: 30 },
  kicker: { color: '#78908A', fontSize: 11, fontWeight: '700', letterSpacing: 1.5, marginTop: 14 },
  heading: { color: '#173D35', fontSize: 29, lineHeight: 36, fontWeight: '800', marginTop: 7 },
  subtitle: { color: '#70817C', fontSize: 14, lineHeight: 20, marginTop: 7 },
  searchBox: { height: 51, borderRadius: 14, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, marginTop: 20, marginBottom: 27 },
  searchIcon: { color: '#173D35', fontSize: 25, marginRight: 8 },
  searchInput: { flex: 1, color: '#173D35', fontSize: 13, paddingVertical: 0 },
  searchHint: { color: '#9AA6A2', fontSize: 14 },
  clearSearch: { color: '#81918B', fontSize: 22, paddingHorizontal: 3 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  sectionTitle: { color: '#173D35', fontSize: 18, fontWeight: '800' },
  articleCount: { color: '#81918B', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  composer: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, marginBottom: 18 },
  composerHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  composerTitle: { color: '#173D35', fontSize: 18, fontWeight: '800' },
  closeComposer: { color: '#81918B', fontSize: 24, paddingHorizontal: 4 },
  titleInput: { color: '#173D35', fontSize: 16, fontWeight: '700', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#EDF0EE' },
  bodyInput: { minHeight: 100, color: '#52635C', fontSize: 14, lineHeight: 21, paddingTop: 12 },
  composerActions: { flexDirection: 'row', gap: 9, justifyContent: 'flex-end', marginTop: 8 },
  secondaryButton: { paddingVertical: 11, paddingHorizontal: 14, borderRadius: 11, backgroundColor: '#F1F4F2' },
  secondaryButtonText: { color: '#416B5A', fontSize: 12, fontWeight: '700' },
  publishButton: { paddingVertical: 11, paddingHorizontal: 15, borderRadius: 11, backgroundColor: '#D8F36A' },
  publishButtonText: { color: '#173D35', fontSize: 12, fontWeight: '700' },
  errorBox: { backgroundColor: '#FFF1EF', borderRadius: 14, padding: 14, marginBottom: 14 },
  errorText: { color: '#A63E32', fontSize: 12, lineHeight: 18 },
  retryText: { color: '#173D35', fontSize: 12, fontWeight: '700', marginTop: 8 },
  loading: { marginTop: 28 },
  emptyState: { color: '#81918B', fontSize: 13, lineHeight: 19, textAlign: 'center', padding: 28 },
  storyCard: { backgroundColor: '#FFFFFF', borderRadius: 18, overflow: 'hidden', marginBottom: 18 },
  storyCover: { width: '100%', height: 190, backgroundColor: '#E5EDDF' },
  storyCoverPlaceholder: { height: 160, backgroundColor: '#E5EDDF', alignItems: 'center', justifyContent: 'center' },
  coverBrandMark: { width: 42, height: 42, borderRadius: 12, backgroundColor: '#173D35', alignItems: 'center', justifyContent: 'center' },
  coverBrandLetter: { color: '#D8F36A', fontSize: 24, fontWeight: '800' },
  coverCategory: { color: '#557D54', fontSize: 10, fontWeight: '700', letterSpacing: 1.5, marginTop: 9 },
  storyContent: { padding: 15 },
  storyEyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 5 },
  storyCategory: { color: '#557D54', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  statusDot: { width: 6, height: 6, borderRadius: 3, marginLeft: 4 },
  publishedDot: { backgroundColor: '#56A477' },
  draftDot: { backgroundColor: '#E2A944' },
  statusText: { color: '#81918B', fontSize: 10 },
  storyTitle: { color: '#27413A', fontSize: 16, lineHeight: 22, fontWeight: '700', marginTop: 4 },
  storyDescription: { color: '#70817C', fontSize: 13, lineHeight: 19, marginTop: 6 },
  storyFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  storyDate: { color: '#9AA6A2', fontSize: 11 },
  storyViews: { color: '#81918B', fontSize: 11 },
  bottomNavigation: { height: 74, paddingHorizontal: 10, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#EDF0EE', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  navigationItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  navigationIcon: { color: '#9AA6A2', fontSize: 20, lineHeight: 23 },
  navigationLabel: { color: '#9AA6A2', fontSize: 10 },
  navigationActive: { color: '#173D35', fontWeight: '800' },
  createNavigation: { width: 48, height: 42, borderRadius: 17, backgroundColor: '#173D35', alignItems: 'center', justifyContent: 'center', marginHorizontal: 4 },
  createNavigationPlus: { color: '#D8F36A', fontSize: 26, lineHeight: 30 },
});
