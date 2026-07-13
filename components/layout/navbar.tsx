"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gamepad2, Keyboard, Info, Plus, RefreshCw, Search, Code } from "lucide-react";

import { cn } from "@/lib/utils";
import { DiamondIcon } from "@/components/ui/diamond-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// The app's real routes — flat, matching the existing TopBar nav.
const navigationLinks = [
  { href: "/", label: "Library" },
  { href: "/backlog", label: "Backlog" },
  { href: "/general", label: "General" },
  { href: "/vault", label: "Vault" },
];

export interface NavbarProps {
  platCount?: number;
  searchValue?: string;
  onSearch?: (v: string) => void;
  onAdd?: () => void;
  onSync?: () => void;
  isSyncing?: boolean;
  searchRef?: React.RefObject<HTMLInputElement | null>;
  searchPlaceholder?: string;
}

export function Navbar({
  platCount = 0,
  searchValue = "",
  onSearch,
  onAdd,
  onSync,
  isSyncing = false,
  searchRef,
  searchPlaceholder = "Search…",
}: NavbarProps) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-[60] border-b border-border bg-[rgba(10,11,13,0.62)] px-4 backdrop-blur-[20px] backdrop-saturate-[1.4] md:px-6">
      <div className="flex h-16 items-center justify-between gap-4">
        {/* Left side */}
        <div className="flex items-center gap-2">
          {/* Mobile menu trigger */}
          <Popover>
            <PopoverTrigger asChild>
              <Button className="group size-8 md:hidden" variant="ghost" size="icon">
                <svg
                  className="pointer-events-none"
                  width={16}
                  height={16}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M4 12L20 12"
                    className="origin-center -translate-y-[7px] transition-all duration-300 ease-[cubic-bezier(.5,.85,.25,1.1)] group-aria-expanded:translate-x-0 group-aria-expanded:translate-y-0 group-aria-expanded:rotate-[315deg]"
                  />
                  <path
                    d="M4 12H20"
                    className="origin-center transition-all duration-300 ease-[cubic-bezier(.5,.85,.25,1.8)] group-aria-expanded:rotate-45"
                  />
                  <path
                    d="M4 12H20"
                    className="origin-center translate-y-[7px] transition-all duration-300 ease-[cubic-bezier(.5,.85,.25,1.1)] group-aria-expanded:translate-y-0 group-aria-expanded:rotate-[135deg]"
                  />
                </svg>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-52 p-1 md:hidden">
              <NavigationMenu className="max-w-none *:w-full">
                <NavigationMenuList className="flex-col items-start gap-0">
                  {navigationLinks.map((link) => (
                    <NavigationMenuItem key={link.href} className="w-full">
                      <NavigationMenuLink asChild active={isActive(link.href)}>
                        <Link
                          href={link.href}
                          className={cn(
                            "block rounded-md px-2 py-1.5 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground data-[active]:bg-accent data-[active]:text-accent-foreground",
                            !isActive(link.href) && "text-muted-foreground",
                          )}
                        >
                          {link.label}
                        </Link>
                      </NavigationMenuLink>
                    </NavigationMenuItem>
                  ))}
                </NavigationMenuList>
              </NavigationMenu>
            </PopoverContent>
          </Popover>

          {/* Brand + desktop nav */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex shrink-0 items-center gap-2 text-foreground">
              <span className="font-display text-[21px] font-semibold tracking-[-0.02em]">
                Mi Pile
              </span>
              <DiamondIcon size={12} className="text-[color:var(--plat-3)]" />
            </Link>

            <NavigationMenu className="max-md:hidden">
              <NavigationMenuList className="gap-1">
                {navigationLinks.map((link) => (
                  <NavigationMenuItem key={link.href}>
                    <NavigationMenuLink asChild active={isActive(link.href)}>
                      <Link
                        href={link.href}
                        className={cn(
                          "rounded-md px-3 py-1.5 text-[13.5px] font-medium transition-colors hover:text-foreground data-[active]:bg-accent data-[active]:text-foreground",
                          isActive(link.href) ? "text-foreground" : "text-muted-foreground",
                        )}
                      >
                        {link.label}
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
            </NavigationMenu>
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {/* Platinum counter */}
          <Badge
            variant="secondary"
            className="surface-platinum hidden gap-1.5 rounded-full px-3 py-[5px] font-mono text-[12px] font-bold tracking-[0.03em] sm:inline-flex"
          >
            <DiamondIcon size={11} />
            <span className="tabular-nums">{platCount}</span>
            <span className="max-lg:hidden">plats</span>
          </Badge>

          {/* Search — stays mounted so ⌘K focus works even when visually hidden */}
          <div className="relative max-[720px]:hidden">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--ink-faint)]"
            />
            <input
              ref={searchRef}
              aria-label="Search"
              className="w-[200px] rounded-lg border border-input bg-white/[0.04] py-[9px] pl-9 pr-3.5 text-[13.5px] text-foreground outline-none transition-colors placeholder:text-[color:var(--ink-faint)] focus:border-[color:var(--ac)] lg:w-[220px]"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearch?.(e.target.value)}
            />
          </div>

          {/* Info menu */}
          <InfoMenu />

          {/* Sync */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onSync}
            disabled={isSyncing}
            className="gap-2 max-sm:px-2"
          >
            <RefreshCw size={14} strokeWidth={2.2} className={isSyncing ? "animate-spin" : ""} />
            <span className="max-sm:hidden">{isSyncing ? "Syncing…" : "Sync PSN"}</span>
          </Button>

          {/* Add */}
          <Button size="sm" onClick={onAdd} className="gap-1.5 font-bold max-sm:px-2.5">
            <Plus size={15} strokeWidth={2.2} />
            <span className="max-sm:hidden">Add game</span>
          </Button>
        </div>
      </div>
    </header>
  );
}

// Utility dropdown — help / attribution, exercising the DropdownMenu primitive.
function InfoMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="size-8" aria-label="About Mi Pile">
          <Info className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>About Mi Pile</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <a href="https://github.com" target="_blank" rel="noreferrer">
            <Code className="mr-2 h-4 w-4" />
            Source on GitHub
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href="https://rawg.io" target="_blank" rel="noreferrer">
            <Gamepad2 className="mr-2 h-4 w-4" />
            Game data by RAWG
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <Keyboard className="mr-2 h-4 w-4" />
          Keyboard shortcuts
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
