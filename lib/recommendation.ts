import type { ArticleView } from '@/types';

type ReadingHistoryEntry = {
  title: string;
  content: string;
  category: string;
};

type RecommendationResult = {
  recommendedArticleTitle: string;
  reason: string;
};

function scoreArticle(article: ArticleView, readingHistory: ReadingHistoryEntry[]) {
  return readingHistory.reduce((score, entry) => {
    let nextScore = score;

    if (article.tags.some(tag => tag.toLowerCase() === entry.category.toLowerCase())) {
      nextScore += 3;
    }

    const articleTags = article.tags.map(tag => tag.toLowerCase());
    const historyWords = `${entry.title} ${entry.content} ${entry.category}`.toLowerCase().split(/\W+/).filter(Boolean);

    for (const word of historyWords) {
      if (articleTags.includes(word)) {
        nextScore += 2;
      }

      if (article.title.toLowerCase().includes(word)) {
        nextScore += 1;
      }
    }

    return nextScore;
  }, 0);
}

export async function recommendNextArticle(input: {
  readingHistory: ReadingHistoryEntry[];
  allArticles: ArticleView[];
}): Promise<RecommendationResult | null> {
  const { readingHistory, allArticles } = input;

  if (readingHistory.length === 0 || allArticles.length === 0) {
    return null;
  }

  const readTitles = new Set(readingHistory.map(entry => entry.title));
  const candidateArticles = allArticles.filter(article => !readTitles.has(article.title));

  if (candidateArticles.length === 0) {
    return null;
  }

  const rankedArticle = [...candidateArticles]
    .map(article => ({
      article,
      score: scoreArticle(article, readingHistory),
    }))
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }

      return right.article.lastUpdated.getTime() - left.article.lastUpdated.getTime();
    })[0];

  if (!rankedArticle) {
    return null;
  }

  const recentCategories = [...new Set(readingHistory.map(entry => entry.category).filter(Boolean))];
  const categoryReason =
    recentCategories.length > 0
      ? `It matches your recent interest in ${recentCategories.join(', ')}.`
      : 'It is the strongest match based on your recent reading history.';
  const tagReason =
    rankedArticle.article.tags.length > 0
      ? `It also overlaps with topics like ${rankedArticle.article.tags.slice(0, 3).join(', ')}.`
      : '';

  return {
    recommendedArticleTitle: rankedArticle.article.title,
    reason: `${categoryReason} ${tagReason}`.trim(),
  };
}
