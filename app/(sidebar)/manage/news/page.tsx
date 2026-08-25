import { Button } from "@/components/ui/button";
import { DashboardHeader } from "@/components/dashboard-header";
import { PlusCircle } from "lucide-react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';
import type { Post } from "@/types";
import { listPosts } from "@/lib/db";

export const dynamic = 'force-dynamic';

async function getArticles() {
    return listPosts();
}

export default async function ManageNewsPage() {
  const posts = await getArticles();

  return (
    <div>
      <DashboardHeader title="News Articles">
        <Link href="/manage/news/create">
          <Button>
            <PlusCircle />
            Create Article
          </Button>
        </Link>
      </DashboardHeader>
      <div className="mt-8 grid gap-6 grid-cols-1">
        {posts.map((post) => (
          <Card key={post.id}>
            <CardHeader>
              <div className="space-y-2">
                <Badge variant="outline" className="w-fit">{post.category}</Badge>
                <Link href={`/manage/news/${post.id}`}>
                  <CardTitle className="hover:underline cursor-pointer">{post.title}</CardTitle>
                </Link>
                <CardDescription>{post.description}</CardDescription>
              </div>
            </CardHeader>
            <CardFooter className="text-xs text-muted-foreground flex items-center gap-4">
              <Badge
                variant={
                  post.publishedOn ? "default" : "secondary"
                }
              >
                {post.publishedOn ? "Published" : "Draft"}
              </Badge>
              <span>Created on {format(post.createdOn, 'PPP')}</span>
              {post.publishedOn && <span>Published on {format(post.publishedOn, 'PPP')}</span>}
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
