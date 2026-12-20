"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { Skeleton } from "@/components/ui/skeleton";
import { useRole } from "@/hooks/use-role";
import type { Role } from "@/types";

/**
 * Client-side role gate for dashboard layouts.
 * - not logged in  -> /login
 * - wrong role     -> /access-denied
 * (The Express API enforces the same rules on every request.)
 */
export function RoleGuard({ allow, children }: { allow: Role; children: React.ReactNode }) {
  const router = useRouter();
  const { isLoggedIn, isPending, role } = useRole();

  useEffect(() => {
    if (isPending) return;
    if (!isLoggedIn) router.replace("/login");
    else if (role !== allow) router.replace("/access-denied");
  }, [isPending, isLoggedIn, role, allow, router]);

  if (isPending || !isLoggedIn || role !== allow) {
    return (
      <div className="flex min-h-screen">
        <Skeleton className="hidden h-screen w-64 rounded-none lg:block" />
        <div className="flex-1 space-y-4 p-6">
          <Skeleton className="h-12 w-full" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
          <Skeleton className="h-72 w-full" />
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
