export type Post = {
  id: string;
  title: string;
  description: string;
  post: string; // HTML content
  tags: string[];
  category: string;
  draftedBy: string; // Author/User ID
  ownedBy: string; // Vendor/Account ID
  publishedOn?: Date;
  createdOn: Date;
  coverImage?: string;
  imageHint?: string;
  views?: number;
  author?: {
    id: string;
    name: string;
    avatarUrl: string;
  }
};

export type AppError = {
  id: string;
  message: string;
  stack?: string;
  context: string;
  timestamp: Date;
  resolved: boolean;
}

export type Source = {
    id: string;
    name: string;
    url: string;
    createdAt: Date;
}

export type Media = {
  id?: string;
  url: string;
  alt: string;
  articleId: string;
  uploadedOn: Date;
}

// The following types are based on the old data structure and can be removed or updated.
export type ArticleCategory = 'Politics' | 'Economy' | 'Local';

export type Article = {
  id: string;
  title: string;
  vendor: string;
  content: string;
  category: ArticleCategory;
  imageUrl: string;
  imageHint: string;
};
