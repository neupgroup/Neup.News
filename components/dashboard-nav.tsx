'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Newspaper, Settings, User, ArrowLeft, ShieldAlert, BookText, CreditCard } from "lucide-react";

import { cn } from "@/lib/utils";
import { Separator } from "./ui/separator";

const navItems = [
    {
        href: "/manage/home",
        label: "Home",
        icon: Home,
    },
    {
        href: "/manage/news",
        label: "News",
        icon: Newspaper,
    },
];

const secondaryNavItems = [
    {
        href: "/manage/account",
        label: "Account",
        icon: User,
    },
    {
        href: "/manage/settings",
        label: "Settings",
        icon: Settings,
    },
]

const rootNavItems = [
    {
        href: "/manage/root/site/errors",
        label: "Errors",
        icon: ShieldAlert,
    },
    {
        href: "/manage/root/sources",
        label: "Sources",
        icon: BookText,
    },
    {
        href: "/manage/root/payments",
        label: "Payments",
        icon: CreditCard,
    }
]

export function DashboardNav() {
    const pathname = usePathname();

    return (
        <nav className="grid items-start gap-2">
            {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                    <span
                        className={cn(
                            "group flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground",
                            pathname.startsWith(item.href) && !pathname.includes('/news/') ? "bg-accent" : "transparent"
                        )}
                    >
                        <item.icon className="mr-2 h-4 w-4" />
                        <span>{item.label}</span>
                    </span>
                </Link>
            ))}
            <Separator className="my-2" />
            <p className="px-3 py-2 text-xs font-semibold text-muted-foreground">Site</p>
            {rootNavItems.map((item) => (
                <Link key={item.href} href={item.href}>
                    <span
                        className={cn(
                            "group flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground",
                            pathname.startsWith(item.href) ? "bg-accent" : "transparent"
                        )}
                    >
                        <item.icon className="mr-2 h-4 w-4" />
                        <span>{item.label}</span>
                    </span>
                </Link>
            ))}
            <Separator className="my-2" />
            {secondaryNavItems.map((item) => (
                 <Link key={item.href} href={item.href}>
                 <span
                     className={cn(
                         "group flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground",
                         pathname.startsWith(item.href) ? "bg-accent" : "transparent"
                     )}
                 >
                     <item.icon className="mr-2 h-4 w-4" />
                     <span>{item.label}</span>
                 </span>
             </Link>
            ))}
            <Separator className="my-2" />
            <Link href="/">
                <span
                    className={cn(
                        "group flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground",
                        "transparent"
                    )}
                >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    <span>Neup.News</span>
                </span>
            </Link>
        </nav>
    );
}
