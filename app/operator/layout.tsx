"use client";

import { Bell, ClipboardList, LayoutDashboard, Recycle, User } from "lucide-react";

import { DashboardShell, type NavItem } from "@/components/layout/dashboard-shell";

const items: NavItem[] = [
  { href: "/operator/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/operator/requests", label: "Assigned Requests", icon: ClipboardList },
  { href: "/operator/recycling", label: "Sorting & Recycling", icon: Recycle },
  { href: "/operator/notifications", label: "Notifications", icon: Bell },
  { href: "/operator/profile", label: "Profile", icon: User },
];

export default function OperatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell role="operator" roleLabel="Operator" items={items}>
      {children}
    </DashboardShell>
  );
}
