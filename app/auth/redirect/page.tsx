"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { useRole } from "@/hooks/use-role";

/** Landing page after Google sign-in: sends the user to their role's dashboard. */
export default function AuthRedirectPage() {
  const router = useRouter();
  const { isPending, isLoggedIn, home } = useRole();

  useEffect(() => {
    if (isPending) return;
    router.replace(isLoggedIn ? home : "/login");
  }, [isPending, isLoggedIn, home, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-muted-foreground">
      <Loader2 className="size-8 animate-spin text-primary" />
      <p className="text-sm">Signing you in…</p>
    </div>
  );
}
