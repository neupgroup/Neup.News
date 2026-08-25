import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type ProfileHeaderProps = {
    avatarUrl: string;
    name: string;
    joinedDate: string;
}

export function ProfileHeader({ avatarUrl, name, joinedDate }: ProfileHeaderProps) {
    return (
        <div className="flex items-center space-x-6">
            <Avatar className="h-24 w-24 md:h-32 md:w-32">
                <AvatarImage src={avatarUrl} alt={name} />
                <AvatarFallback>{name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="space-y-1">
                <h1 className="text-3xl md:text-4xl font-bold">{name}</h1>
                <p className="text-muted-foreground">{joinedDate}</p>
            </div>
        </div>
    );
}
