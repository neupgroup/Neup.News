import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import theme from '@base/theme.json';
import BottomNav from '@/components/bottom-nav';
import { listManagedNews, type NewsArticle } from '@/lib/news/api';

// Format a published date in the reader's local timezone.
function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(value));
}

// Show a branded placeholder when a story has no cover image.
function StoryCover({ image, category }: { image?: string; category: string }) {
  if (image) return <Image source={{ uri: image }} style={styles.storyCover} />;

  return (
    <View style={styles.storyCoverPlaceholder}>
      <View style={styles.coverBrandMark}><Text style={styles.coverBrandLetter}>N</Text></View>
      <Text style={styles.coverCategory}>{category.toUpperCase()}</Text>
    </View>
  );
}

// Open the complete article when a reader selects a story card.
function StoryCard({ post }: { post: NewsArticle }) {
  return (
    <Pressable onPress={() => router.push(`/article/${encodeURIComponent(post.slug)}`)} style={styles.storyCard} accessibilityRole="button" accessibilityLabel={`Read ${post.title}`}>
      <StoryCover image={post.featuredImage} category={post.tags[0] ?? post.language} />
      <View style={styles.storyContent}>
        <Text style={styles.storyCategory}>{(post.tags[0] ?? post.language).toUpperCase()}</Text>
        <Text numberOfLines={2} style={styles.storyTitle}>{post.title}</Text>
        <Text numberOfLines={2} style={styles.storyDescription}>{post.excerpt || post.summary || post.content}</Text>
        <View style={styles.storyFooter}>
          <Text style={styles.storyDate}>{formatDate(post.publishedOn ?? post.lastUpdated)}</Text>
          <Text style={styles.storyViews}>{post.language.toUpperCase()}</Text>
        </View>
      </View>
    </Pressable>
  );
}

// Show the reader's home feed with published stories and primary navigation.
export default function HomeScreen() {
  const [posts, setPosts] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Refresh published stories and show a retry state if the API is unavailable.
  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setPosts((await listManagedNews('published')).articles);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load stories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.appHeader}>
        <View style={styles.brand}>
          <View style={styles.brandMark}><Text style={styles.brandLetter}>N</Text></View>
          <Text style={styles.brandName}>Neup.News</Text>
        </View>
        <Pressable onPress={() => router.push('/profile')} style={styles.avatar} accessibilityRole="button" accessibilityLabel="Open profile">
          <Text style={styles.avatarText}>N</Text>
        </Pressable>
      </View>

      <FlatList
        data={posts}
        keyExtractor={(item) => item.slug}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={theme.primary[700]} colors={[theme.primary[700]]} />}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={(
          <>
            <Text style={styles.kicker}>THE LATEST</Text>
            <Text style={styles.heading}>Stories worth sharing</Text>
            <Text style={styles.subtitle}>News and ideas from your world.</Text>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Latest stories</Text>
              <Text style={styles.articleCount}>{posts.length} STORIES</Text>
            </View>
            {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text><Pressable onPress={() => void refresh()}><Text style={styles.retryText}>Try again</Text></Pressable></View> : null}
          </>
        )}
        ListEmptyComponent={loading ? <ActivityIndicator color={theme.primary[700]} style={styles.loading} /> : <Text style={styles.emptyState}>No published stories are available yet.</Text>}
        renderItem={({ item }) => <StoryCard post={item} />}
      />
      <BottomNav />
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
  subtitle: { color: '#70817C', fontSize: 14, lineHeight: 20, marginTop: 7, marginBottom: 27 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  sectionTitle: { color: '#173D35', fontSize: 18, fontWeight: '800' },
  articleCount: { color: '#81918B', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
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
  storyCategory: { color: '#557D54', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  storyTitle: { color: '#27413A', fontSize: 17, lineHeight: 23, fontWeight: '700', marginTop: 7 },
  storyDescription: { color: '#70817C', fontSize: 13, lineHeight: 19, marginTop: 6 },
  storyFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  storyDate: { color: '#9AA6A2', fontSize: 11 },
  storyViews: { color: '#81918B', fontSize: 11 },
});
