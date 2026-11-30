import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import theme from '@base/theme.json';
import { getNewsArticle, type NewsPost } from '@/lib/news/api';

// Turn common article HTML into readable paragraphs for the native reader.
function articleParagraphs(content: string): string[] {
  const normalized = content
    .replace(/<\/(p|div|h[1-6]|li|blockquote)>/gi, '\n\n')
    .replace(/<br\s*\/?\s*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");

  return normalized.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean);
}

// Format a full article date using the device's locale and timezone.
function formatArticleDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(value));
}

// Present the selected story as a long-form, scrollable reading page.
export default function ArticleScreen() {
  const { id: routeId } = useLocalSearchParams<{ id: string | string[] }>();
  const id = Array.isArray(routeId) ? routeId[0] : routeId;
  const router = useRouter();
  const [article, setArticle] = useState<NewsPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch the complete story whenever the route ID changes.
  const loadArticle = useCallback(async () => {
    if (!id) {
      setError('This article link is missing its ID.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      setArticle(await getNewsArticle(id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load this article.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { void loadArticle(); }, [loadArticle]);

  const bodyParagraphs = article ? articleParagraphs(article.post || article.description) : [];

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <Stack.Screen options={{ title: article?.title ?? 'Article' }} />
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityRole="button" accessibilityLabel="Go back">
          <Text style={styles.backIcon}>‹</Text>
          <Text style={styles.backLabel}>Back</Text>
        </Pressable>
        <View style={styles.brandMark}><Text style={styles.brandLetter}>N</Text></View>
      </View>

      {loading ? (
        <View style={styles.centerState}><ActivityIndicator size="large" color={theme.primary[700]} /><Text style={styles.stateText}>Loading article…</Text></View>
      ) : error ? (
        <View style={styles.centerState}>
          <Text style={styles.stateTitle}>Article unavailable</Text>
          <Text style={styles.stateText}>{error}</Text>
          <Pressable onPress={() => void loadArticle()} style={styles.retryButton}><Text style={styles.retryText}>Try again</Text></Pressable>
        </View>
      ) : article ? (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {article.coverImage ? <Image source={{ uri: article.coverImage }} style={styles.cover} resizeMode="cover" /> : null}
          <View style={styles.articleHeader}>
            <View style={styles.categoryPill}><Text style={styles.categoryText}>{article.category || 'General'}</Text></View>
            <Text style={styles.headline}>{article.title}</Text>
            {article.description ? <Text style={styles.dek}>{article.description}</Text> : null}
            <View style={styles.bylineRow}>
              <View style={styles.authorAvatar}><Text style={styles.authorInitial}>{(article.draftedBy || 'N').slice(0, 1).toUpperCase()}</Text></View>
              <View style={styles.bylineCopy}>
                <Text style={styles.authorName}>{article.draftedBy || 'Neup.News'}</Text>
                <Text style={styles.dateText}>{formatArticleDate(article.publishedOn ?? article.createdOn)} · {article.views.toLocaleString()} views</Text>
              </View>
            </View>
          </View>

          <View style={styles.articleBody}>
            {bodyParagraphs.map((paragraph, index) => <Text key={`${index}-${paragraph.slice(0, 20)}`} style={styles.paragraph}>{paragraph}</Text>)}
          </View>

          {article.tags.length ? (
            <View style={styles.tagsSection}>
              <Text style={styles.tagsHeading}>TOPICS</Text>
              <View style={styles.tagsRow}>{article.tags.map((tag) => <View key={tag} style={styles.tag}><Text style={styles.tagText}>{tag}</Text></View>)}</View>
            </View>
          ) : null}
          <View style={styles.endMark}><View style={styles.endLine} /><Text style={styles.endLetter}>N</Text><View style={styles.endLine} /></View>
        </ScrollView>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  topBar: { height: 58, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#F0F2F1' },
  backButton: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingRight: 12 },
  backIcon: { color: '#173D35', fontSize: 31, lineHeight: 32, marginTop: -3 },
  backLabel: { color: '#52635C', fontSize: 13, fontWeight: '600' },
  brandMark: { width: 32, height: 32, borderRadius: 9, backgroundColor: '#173D35', alignItems: 'center', justifyContent: 'center' },
  brandLetter: { color: '#D8F36A', fontSize: 18, fontWeight: '800' },
  centerState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  stateTitle: { color: '#173D35', fontSize: 21, fontWeight: '800' },
  stateText: { color: '#70817C', fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 12 },
  retryButton: { marginTop: 20, borderRadius: 12, backgroundColor: '#173D35', paddingVertical: 12, paddingHorizontal: 20 },
  retryText: { color: '#D8F36A', fontSize: 13, fontWeight: '700' },
  content: { paddingBottom: 48 },
  cover: { width: '100%', height: 260, backgroundColor: '#E5EDDF' },
  articleHeader: { paddingHorizontal: 22, paddingTop: 25, paddingBottom: 20 },
  categoryPill: { alignSelf: 'flex-start', borderRadius: 20, backgroundColor: '#EEF4E4', paddingVertical: 6, paddingHorizontal: 10 },
  categoryText: { color: '#557D54', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  headline: { color: '#173D35', fontSize: 31, lineHeight: 38, fontWeight: '800', marginTop: 14 },
  dek: { color: '#70817C', fontSize: 16, lineHeight: 24, marginTop: 12 },
  bylineRow: { flexDirection: 'row', alignItems: 'center', marginTop: 20, paddingTop: 17, borderTopWidth: 1, borderTopColor: '#EDF0EE' },
  authorAvatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#E5EDDF', alignItems: 'center', justifyContent: 'center' },
  authorInitial: { color: '#173D35', fontSize: 15, fontWeight: '800' },
  bylineCopy: { marginLeft: 10 },
  authorName: { color: '#27413A', fontSize: 12, fontWeight: '700' },
  dateText: { color: '#9AA6A2', fontSize: 11, marginTop: 4 },
  articleBody: { paddingHorizontal: 22, paddingTop: 4 },
  paragraph: { color: '#394D46', fontSize: 16, lineHeight: 28, marginBottom: 18 },
  tagsSection: { paddingHorizontal: 22, paddingTop: 18, borderTopWidth: 1, borderTopColor: '#EDF0EE', marginTop: 8 },
  tagsHeading: { color: '#81918B', fontSize: 10, fontWeight: '800', letterSpacing: 1.3, marginBottom: 11 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { borderRadius: 18, backgroundColor: '#F3F5F3', paddingVertical: 7, paddingHorizontal: 11 },
  tagText: { color: '#52635C', fontSize: 12, fontWeight: '600' },
  endMark: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 36 },
  endLine: { width: 54, height: 1, backgroundColor: '#E3E9E5' },
  endLetter: { color: '#81918B', fontSize: 12, fontWeight: '800' },
});
