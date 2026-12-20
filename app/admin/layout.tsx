"use client";

import {
  Bell,
  ClipboardList,
  LayoutDashboard,
  MapPinned,
  Shapes,
  User,
  Users,
} from "lucide-react";

import { DashboardShell, type NavItem } from "@/components/layout/dashboard-shell";

const items: NavItem[] = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/requests", label: "Collection Requests", icon: ClipboardList },
  { href: "/admin/categories", label: "Waste Categories", icon: Shapes },
  { href: "/admin/operators", label: "Operators", icon: Users },
  { href: "/admin/areas", label: "Service Areas", icon: MapPinned },
  { href: "/admin/notifications", label: "Notifications", icon: Bell },
  { href: "/admin/profile", label: "Profile", icon: User },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell role="admin" roleLabel="Administrator" items={items}>
      {children}
    </DashboardShell>
  );
}
