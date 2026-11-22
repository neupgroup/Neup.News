'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Editor } from "@/components/editor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from '@neup/core/hooks/useToast';
import type { Post } from '@/types';
import { updateArticle } from '@/lib/actions/manage/news/update';
import { logError } from '@/lib/actions/log-error';
import { CalendarIcon, Upload } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function EditNewsForm({ article }: { article: Post }) {
  const router = useRouter();
  const { toast } = useToast();
  const [title, setTitle] = useState(article.title);
  const [content, setContent] = useState(article.post);
  const [coverImage, setCoverImage] = useState(article.coverImage || '');
  const [imageHint, setImageHint] = useState(article.imageHint || '');
  const [author, setAuthor] = useState(article.draftedBy || '');
  const [vendor, setVendor] = useState(article.ownedBy || '');
  const [tags, setTags] = useState(article.tags?.join(', ') || '');
  const [category, setCategory] = useState(article.category || 'General');
  const [publishedOn, setPublishedOn] = useState<Date | undefined>(article.publishedOn);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleUpdate = (newContent: string) => {
    setContent(newContent);
  };

  const handleCoverImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (publish: boolean) => {
    setIsSubmitting(true);

    try {
      const result = await updateArticle({
        articleId: article.id,
        title,
        htmlContent: content,
        coverImage,
        imageHint,
        author,
        vendor,
        tags: tags.split(',').map(t => t.trim()).filter(t => t),
        category,
        publish,
        publishedOn: publish ? (publishedOn || new Date()) : undefined,
      });

      if (result.success) {
        toast({
          name: 'news-edit',
          state: 'success',
          title: `Article ${publish ? 'Published' : 'Updated'}!`,
          description: 'Your changes have been saved successfully.',
        });
        router.push(`/manage/news/${article.id}`);
        router.refresh();
      } else {
        throw new Error(result.message || 'An unknown error occurred.');
      }
    } catch (error) {
      const caughtError = error instanceof Error ? error : new Error(String(error));
      await logError({ message: caughtError.message, stack: caughtError.stack, context: 'manage news edit form' });
      const errorMessage = caughtError.message || 'Failed to save the article. Please try again.';
      toast({
        name: 'news-edit',
        state: 'error',
        title: 'Error Updating Article',
        description: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 space-y-6">
        <div className="rounded-[28px] border border-border/60 bg-card px-6 py-6 shadow-sm md:px-8 md:py-8">
          <div className="space-y-6">
            {coverImage ? (
              <div className="group relative h-96 w-full overflow-hidden rounded-2xl border border-border/60">
                <img src={coverImage} alt="Cover preview" className="h-full w-full object-cover" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity group-hover:opacity-100">
                  <Button variant="secondary" onClick={() => document.getElementById('cover-image-upload-main')?.click()}>
                    Change Image
                  </Button>
                  <Input id="cover-image-upload-main" type="file" accept="image/*" onChange={handleCoverImageUpload} className="hidden" />
                </div>
              </div>
            ) : (
              <div
                className="relative flex h-64 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border/70 bg-muted/30 transition-colors hover:bg-accent/50"
                onClick={() => document.getElementById('cover-image-upload-main')?.click()}
              >
                <div className="text-center">
                  <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-2 text-sm text-muted-foreground">
                    <span className="font-semibold">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-muted-foreground">PNG, JPG, GIF up to 10MB</p>
                </div>
                <Input id="cover-image-upload-main" type="file" accept="image/*" onChange={handleCoverImageUpload} className="hidden" />
              </div>
            )}
            <Input
              placeholder="Describe this image for accessibility and SEO"
              value={imageHint}
              onChange={(e) => setImageHint(e.target.value)}
              className="h-auto rounded-none border-0 border-b border-transparent bg-transparent px-0 pb-3 pt-0 text-base text-muted-foreground shadow-none focus-visible:border-border focus-visible:ring-0"
            />
          </div>
        </div>

        <div className="rounded-[28px] border border-border/60 bg-card px-6 py-8 shadow-sm md:px-8">
          <Input
            placeholder="Title goes here"
            className="mb-6 h-auto rounded-none border-0 px-0 text-4xl font-bold tracking-tight shadow-none focus-visible:ring-0 md:text-5xl"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Editor onUpdate={handleUpdate} content={content} placeholder="Story goes here." />
        </div>
      </div>

      <aside className="min-w-0 xl:sticky xl:top-24">
        <div className="space-y-5">
          <div className="rounded-[24px] border border-border/60 bg-card p-5 shadow-sm">
            <div className="flex flex-col gap-3">
              <Button onClick={() => handleSave(true)} disabled={isSubmitting || !title || !content} className="h-11">
                {isSubmitting ? 'Publishing...' : 'Publish / Update'}
              </Button>
              <Button variant="secondary" onClick={() => handleSave(false)} disabled={isSubmitting || !title || !content} className="h-11">
                {isSubmitting ? 'Saving...' : 'Save Draft'}
              </Button>
            </div>
          </div>

          <Card className="rounded-[24px] border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="author">Author</Label>
                  <Input id="author" value={author} onChange={(e) => setAuthor(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vendor">Published By</Label>
                  <Input id="vendor" value={vendor} onChange={(e) => setVendor(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Publish On</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          'w-full justify-start text-left font-normal',
                          !publishedOn && 'text-muted-foreground'
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {publishedOn ? format(publishedOn, 'PPP') : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={publishedOn}
                        onSelect={setPublishedOn}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-[24px] border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Organization</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="General">General</SelectItem>
                    <SelectItem value="Politics">Politics</SelectItem>
                    <SelectItem value="Economy">Economy</SelectItem>
                    <SelectItem value="Local">Local</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="tags">Tags</Label>
                <Input id="tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="politics, nepal, breaking" />
              </div>
            </CardContent>
          </Card>
        </div>
      </aside>
    </div>
  );
}
