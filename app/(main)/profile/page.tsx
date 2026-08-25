import { Header } from "@/components/header";
import { ProfileHeader } from "@/components/profile/profile-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";

export default function ProfilePage() {
  // Placeholder data - in a real app, you would fetch this for the logged-in user
  const user = {
    name: "Kishor Kumar",
    avatarUrl: "https://picsum.photos/seed/1/128/128",
    joinedDate: "Joined in April 2024",
  };

  const savedArticles = [
    { id: '1', title: 'Nepal\'s Push for Renewable Energy', source: 'The Kathmandu Post', date: 'May 10, 2024' },
    { id: '2', title: 'Tech Startups on the Rise in Pokhara', source: 'Republica', date: 'May 8, 2024' },
  ];

  const followedVendors = [
    { name: 'The Kathmandu Post', avatarUrl: 'https://picsum.photos/seed/ktmpost/40/40' },
    { name: 'Republica', avatarUrl: 'https://picsum.photos/seed/republica/40/40' },
    { name: 'Onlinekhabar', avatarUrl: 'https://picsum.photos/seed/ok/40/40' },
  ]

  const followedTopics = [
      { name: 'Politics' },
      { name: 'Technology' },
      { name: 'Local News' }
  ]

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 w-full container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <ProfileHeader
            avatarUrl={user.avatarUrl}
            name={user.name}
            joinedDate={user.joinedDate}
          />

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Saved Articles</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                    {savedArticles.map(article => (
                        <div key={article.id}>
                          <p className="font-semibold hover:underline cursor-pointer">{article.title}</p>
                          <p className="text-sm text-muted-foreground">{article.source} · {article.date}</p>
                        </div>
                    ))}
                    {savedArticles.length === 0 && (
                        <p className="text-muted-foreground text-center py-8">
                            You haven&apos;t saved any articles yet.
                        </p>
                    )}
                    </CardContent>
                </Card>
            </div>
            <div className="space-y-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Following Vendors</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {followedVendors.map(vendor => (
                            <Link key={vendor.name} href="#" className="flex items-center gap-3 group">
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={vendor.avatarUrl} alt={vendor.name} />
                                    <AvatarFallback>{vendor.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <p className="font-semibold group-hover:underline">{vendor.name}</p>
                            </Link>
                        ))}
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Following Topics</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {followedTopics.map(topic => (
                           <Link key={topic.name} href={`/topics/${topic.name.toLowerCase().replace(' ', '-')}`} className="block font-semibold hover:underline">
                             {topic.name}
                           </Link>
                        ))}
                    </CardContent>
                </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
