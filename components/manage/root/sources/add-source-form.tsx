'use client';

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@neup/core/hooks/useToast";
import { createSource } from "@/lib/actions/manage/root/sources/create";
import { logError } from "@/lib/actions/log-error";

const formSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  url: z.string().url({ message: "Please enter a valid URL." }),
});

export function AddSourceForm() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      url: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
        const result = await createSource(values);
        if (result.success) {
            toast({
                name: "source-actions",
                state: "success",
                title: "Source Added!",
                description: `The source "${values.name}" has been added successfully.`,
            });
            form.reset();
        } else {
            throw new Error(result.message || "An unknown error occurred.");
        }
    } catch (error) {
        const e = error as Error;
        console.error(e);
        logError({
            message: e.message,
            stack: e.stack,
            context: 'add-source-form'
        });
        toast({
            name: "source-actions",
            state: "error",
            title: "Error",
            description: e.message,
        });
    } finally {
        setIsSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add New Source</CardTitle>
        <CardDescription>
          Add a new news portal to start indexing articles from it.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Source Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. The Kathmandu Post" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Source URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://kathmandupost.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Adding...' : 'Add Source'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
