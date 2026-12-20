"use client";

import Link from "next/link";
import { PackagePlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useRole } from "@/hooks/use-role";

/**
 * Customer -> request page. Logged-out -> login (then back to the request page).
 * Operators / admins are sent to their own dashboard (only customers can request).
 */
export function RequestPickupButton({
  size = "lg",
  variant = "accent",
  label = "Request Waste Pickup",
  className,
  icon = true,
}: {
  size?: "default" | "sm" | "lg";
  variant?: "default" | "accent" | "outline" | "secondary";
  label?: string;
  className?: string;
  icon?: boolean;
}) {
  const { isLoggedIn, role, home } = useRole();
  const href = !isLoggedIn
    ? "/login?redirect=/dashboard/request-pickup"
    : role === "customer"
      ? "/dashboard/request-pickup"
      : home;
  return (
    <Button asChild size={size} variant={variant} className={className}>
      <Link href={href}>
        {icon && <PackagePlus />} {label}
      </Link>
    </Button>
  );
}
