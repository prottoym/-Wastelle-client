"use client";

import { useSession } from "@/lib/auth-client";
import { ROLE_HOME } from "@/lib/constants";
import type { Role } from "@/types";

export function useRole() {
  const { data, isPending } = useSession();
  const user = data?.user;
  const role = ((user as { role?: string } | undefined)?.role ?? "customer") as Role;
  return {
    user,
    role,
    isPending,
    isLoggedIn: !!user,
    home: ROLE_HOME[role] ?? "/dashboard",
    profileHref:
      role === "admin" ? "/admin/profile" : role === "operator" ? "/operator/profile" : "/dashboard/profile",
  };
}
