"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Globe, LogOut, Menu, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { NotificationBell } from "@/components/layout/notification-bell";
import { RoleGuard } from "@/components/layout/role-guard";
import { Logo } from "@/components/shared/logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useRole } from "@/hooks/use-role";
import { clearToken } from "@/lib/api";
import { signOut } from "@/lib/auth-client";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

function SidebarContent({
  items,
  roleLabel,
  onNavigate,
}: {
  items: NavItem[];
  roleLabel: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const base = items[0].href; // overview link is exact-match only
  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center border-b border-sidebar-border px-5">
        <Logo light />
      </div>
      <div className="px-5 pt-5">
        <Badge className="bg-sidebar-accent text-accent">{roleLabel}</Badge>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {items.map(({ href, label, icon: Icon }) => {
          const active = href === base ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                  : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon className="size-[18px]" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-sidebar-border p-4">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-sidebar-foreground/75 hover:bg-sidebar-accent"
        >
          <Globe className="size-[18px]" /> Back to website
        </Link>
      </div>
    </div>
  );
}

function ShellInner({
  items,
  roleLabel,
  children,
}: {
  items: NavItem[];
  roleLabel: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, profileHref } = useRole();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    await signOut();
    clearToken();
    toast.success("Logged out successfully");
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-muted/40">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <SidebarContent items={items} roleLabel={roleLabel} />
      </aside>

      {/* Mobile sidebar */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 border-0 p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">Dashboard navigation</SheetDescription>
          <SidebarContent items={items} roleLabel={roleLabel} onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b bg-background/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu className="size-5" />
            </Button>
            <p className="hidden text-sm text-muted-foreground sm:block">
              Welcome back, <span className="font-semibold text-foreground">{user?.name}</span>
            </p>
          </div>
          <div className="flex items-center gap-1">
            <NotificationBell />
            <DropdownMenu>
              <DropdownMenuTrigger className="ml-1 flex items-center gap-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Avatar>
                  <AvatarImage src={user?.image ?? undefined} />
                  <AvatarFallback>{initials(user?.name)}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  <p className="max-w-44 truncate">{user?.name}</p>
                  <p className="max-w-44 truncate text-xs font-normal text-muted-foreground">
                    {user?.email}
                  </p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => router.push(profileHref)}>Profile</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => router.push("/")}>Website</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={handleLogout}>
                  <LogOut /> Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="w-full p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}

export function DashboardShell({
  role,
  roleLabel,
  items,
  children,
}: {
  role: Role;
  roleLabel: string;
  items: NavItem[];
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allow={role}>
      <ShellInner items={items} roleLabel={roleLabel}>
        {children}
      </ShellInner>
    </RoleGuard>
  );
}
