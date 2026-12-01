import { notFound } from "next/navigation";
import { DashboardHeader } from "@/components/dashboard-header";
import { Button } from '@neup/components/ui/button';
import { PenSquare } from "lucide-react";
import Link from "next/link";
import { format } from 'date-fns';
import { Badge } from '@neup/components/ui/badge';
import type { ArticleView } from "@/types";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from '@neup/components/ui/card';
import { getArticleBySlug } from "@/lib/db";

export const dynamic = 'force-dynamic';

async function getArticle(slug: string): Promise<ArticleView | null> {
    return getArticleBySlug(slug, true);
}


export default async function ViewNewsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) {
    notFound();
  }

  return (
    <div>
      <DashboardHeader
        title="View News Article"
      >
        <Link href={`/canvas?article=${article.slug}`}>
          <Button type="outlined" variant="tertiary">
              <PenSquare />
              Edit
          </Button>
        </Link>
      </DashboardHeader>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-4 gap-12">
        <div className="lg:col-span-3 space-y-8">
            {article.featuredImage && (
                <div className="relative h-96 rounded-lg overflow-hidden">
                  <Image
                    src={article.featuredImage}
                    alt={article.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                </div>
              )}
            <div 
              className="prose max-w-none"
              dangerouslySetInnerHTML={{ __html: article.content }} 
            />
        </div>
        <aside className="lg:col-span-1">
            <div className="sticky top-20">
                <div className="max-h-[calc(100vh-6rem)] overflow-y-auto space-y-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Status</span>
                                 <Badge
                                    variant={
                                    article.publishedOn ? "default" : "secondary"
                                    }
                                >
                                    {article.publishedOn ? "Published" : "Draft"}
                                </Badge>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Author</span>
                                <span>{article.author?.name ?? 'Unknown Author'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Publisher</span>
                                <span>{article.author?.name ?? 'Unknown Author'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Created</span>
                                <span>{format(article.lastUpdated, 'PPP')}</span>
                            </div>
                             {article.publishedOn && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Published</span>
                                    <span>{format(article.publishedOn, 'PPP')}</span>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Organization</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                           <div className="flex justify-between">
                                <span className="text-muted-foreground">Language</span>
                                <span>{article.language}</span>
                            </div>
                            <div className="space-y-2">
                               <span className="text-muted-foreground">Tags</span>
                               <div className="flex flex-wrap gap-2">
                                {article.tags.map(tag => (
                                    <Badge key={tag} variant="outline">{tag}</Badge>
                                ))}
                               </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </aside>
      </div>
    </div>
  );
}
