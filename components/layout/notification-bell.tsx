"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useQuery } from "@/hooks/use-query";
import { api } from "@/lib/api";
import { fmtDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AppNotification, Paginated } from "@/types";

/** In-app notifications (plain API polling, no websockets). */
export function NotificationBell() {
  const { data, refetch } = useQuery<Paginated<AppNotification>>("/notifications", {
    query: { limit: 8 },
  });
  const items = data?.items ?? [];
  const unread = items.filter((n) => !n.isRead).length;

  useEffect(() => {
    const t = setInterval(refetch, 60_000);
    return () => clearInterval(t);
  }, [refetch]);

  async function markAll() {
    try {
      await api("/notifications/read-all", { method: "PATCH" });
      refetch();
    } catch {
      toast.error("Could not update notifications");
    }
  }

  async function markOne(id: string) {
    try {
      await api(`/notifications/${id}/read`, { method: "PATCH" });
      refetch();
    } catch {
      /* ignore */
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell className="size-5" />
          {unread > 0 && (
            <span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
              {unread}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0 sm:w-96">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="font-semibold">Notifications</p>
          {unread > 0 && (
            <button
              onClick={markAll}
              className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <CheckCheck className="size-3.5" /> Mark all read
            </button>
          )}
        </div>
        <div className="max-h-80 overflow-y-auto">
          {items.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
              You&apos;re all caught up.
            </p>
          ) : (
            items.map((n) => {
              const content = (
                <div
                  className={cn(
                    "border-b px-4 py-3 text-left last:border-0 hover:bg-muted/60",
                    !n.isRead && "bg-secondary/60",
                  )}
                >
                  <p className="text-sm font-semibold">{n.title}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{n.message}</p>
                  <p className="mt-1 text-xs text-muted-foreground/80">{fmtDateTime(n.createdAt)}</p>
                </div>
              );
              return n.link ? (
                <Link key={n._id} href={n.link} onClick={() => markOne(n._id)} className="block">
                  {content}
                </Link>
              ) : (
                <button key={n._id} onClick={() => markOne(n._id)} className="block w-full">
                  {content}
                </button>
              );
            })
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
