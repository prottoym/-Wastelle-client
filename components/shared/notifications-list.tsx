"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { toast } from "sonner";

import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@/hooks/use-query";
import { api } from "@/lib/api";
import { fmtDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AppNotification, Paginated } from "@/types";

export function NotificationsList() {
  const [page, setPage] = useState(1);
  const { data, loading, error, refetch } = useQuery<Paginated<AppNotification>>("/notifications", {
    query: { page, limit: 10 },
  });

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
    <>
      <PageHeader
        title="Notifications"
        description="Updates about your requests, payments and recycling."
        actions={
          <Button variant="outline" size="sm" onClick={markAll}>
            <CheckCheck /> Mark all as read
          </Button>
        }
      />
      {error ? (
        <ErrorState message={error.message} onRetry={refetch} />
      ) : loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : !data || data.items.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications" description="You're all caught up." />
      ) : (
        <Card className="gap-0 overflow-hidden py-0">
          {data.items.map((n) => {
            const body = (
              <div
                className={cn(
                  "flex items-start gap-3 border-b px-5 py-4 last:border-0 hover:bg-muted/50",
                  !n.isRead && "bg-secondary/50",
                )}
              >
                <span
                  className={cn(
                    "mt-1.5 size-2.5 shrink-0 rounded-full",
                    n.isRead ? "bg-border" : "bg-primary",
                  )}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{n.title}</p>
                  <p className="text-sm text-muted-foreground">{n.message}</p>
                  <p className="mt-1 text-xs text-muted-foreground/80">{fmtDateTime(n.createdAt)}</p>
                </div>
              </div>
            );
            return n.link ? (
              <Link key={n._id} href={n.link} onClick={() => markOne(n._id)} className="block">
                {body}
              </Link>
            ) : (
              <button key={n._id} onClick={() => markOne(n._id)} className="block w-full text-left">
                {body}
              </button>
            );
          })}
          <Pagination
            page={data.meta.page}
            totalPages={data.meta.totalPages}
            total={data.meta.total}
            onPageChange={setPage}
          />
        </Card>
      )}
    </>
  );
}
