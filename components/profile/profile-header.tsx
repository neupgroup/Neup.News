import { Avatar, AvatarFallback, AvatarImage } from '@neup/components/ui/avatar';

type ProfileHeaderProps = {
    avatarUrl: string | null;
    name: string;
    neupId: string;
    accountType: string;
}

// Show the authenticated profile image, display name, and NeupID handle.
export function ProfileHeader({ avatarUrl, name, neupId, accountType }: ProfileHeaderProps) {
    return (
        <div className="flex items-center space-x-6">
            <Avatar className="h-24 w-24 md:h-32 md:w-32">
                <AvatarImage src={avatarUrl || undefined} alt={name} />
                <AvatarFallback>{name.charAt(0) || neupId.charAt(0) || 'N'}</AvatarFallback>
            </Avatar>
            <div className="space-y-1">
                <h1 className="text-3xl md:text-4xl font-bold">{name}</h1>
                <p className="text-muted-foreground">@{neupId} · {accountType}</p>
            </div>
        </div>
    );
}
