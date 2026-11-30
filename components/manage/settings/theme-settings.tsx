"use client"

import * as React from "react"
import { useTheme } from "next-themes"

import { Button } from '@neup/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@neup/components/ui/dropdown-menu'
import { Label } from '@neup/components/ui/label';
import { Skeleton } from '@neup/components/ui/skeleton';

export function ThemeSettings() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);


  return (
    <div className="flex items-center justify-between">
      <div>
        <Label htmlFor="theme-select">Theme</Label>
        <p className="text-sm text-muted-foreground">Select the theme for the dashboard.</p>
      </div>
      {mounted ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="outlined" variant="tertiary" id="theme-select" className="w-[120px]">
              {theme ? theme.charAt(0).toUpperCase() + theme.slice(1) : 'System'}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setTheme("light")}>
              Light
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("dark")}>
              Dark
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("system")}>
              System
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <Skeleton className="h-9 w-[120px]" />
      )}
    </div>
  )
}
