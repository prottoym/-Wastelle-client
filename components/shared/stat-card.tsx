import type { LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "primary",
  loading,
}: {
  label: string;
  value: React.ReactNode;
  icon: LucideIcon;
  tone?: "primary" | "lime" | "sky" | "amber" | "rose";
  loading?: boolean;
}) {
  const tones = {
    primary: "bg-primary/10 text-primary",
    lime: "bg-accent/60 text-accent-foreground",
    sky: "bg-sky-100 text-sky-700",
    amber: "bg-amber-100 text-amber-700",
    rose: "bg-rose-100 text-rose-700",
  };
  return (
    <Card className="flex-row items-center gap-4 p-5">
      <div className={cn("flex size-12 shrink-0 items-center justify-center rounded-xl", tones[tone])}>
        <Icon className="size-6" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm text-muted-foreground">{label}</p>
        {loading ? (
          <Skeleton className="mt-1 h-7 w-20" />
        ) : (
          <p className="truncate text-2xl font-bold leading-tight">{value}</p>
        )}
      </div>
    </Card>
  );
}
