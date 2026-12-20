import Link from "next/link";
import { Recycle } from "lucide-react";

import { BRAND } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  light = false,
  href = "/",
}: {
  className?: string;
  light?: boolean;
  href?: string;
}) {
  return (
    <Link href={href} className={cn("flex items-center gap-2.5", className)}>
      <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-accent-foreground shadow-sm">
        <Recycle className="size-5" />
      </span>
      <span
        className={cn(
          "font-display text-xl font-bold tracking-tight",
          light ? "text-white" : "text-foreground",
        )}
      >
        {BRAND.name}
      </span>
    </Link>
  );
}
