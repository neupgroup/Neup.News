export type ArticleView = {
  slug: string;
  title: string;
  excerpt: string | null;
  summary: string | null;
  content: string;
  tags: string[];
  language: string;
  accountId: string;
  publishedOn?: Date;
  lastUpdated: Date;
  featuredImage?: string;
  status: string;
  author?: {
    id: string;
    name: string;
    avatarUrl: string;
    accountType: string | null;
    neupId: string | null;
  }
};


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

