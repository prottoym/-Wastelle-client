"use client";

import { Bell, CreditCard, LayoutDashboard, ListChecks, PackagePlus, User } from "lucide-react";

import { ChatWidget } from "@/components/ai/chat-widget";
import { DashboardShell, type NavItem } from "@/components/layout/dashboard-shell";

const items: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/request-pickup", label: "Request Pickup", icon: PackagePlus },
  { href: "/dashboard/requests", label: "My Requests", icon: ListChecks },
  { href: "/dashboard/payments", label: "Payments", icon: CreditCard },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/profile", label: "Profile", icon: User },
];

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell role="customer" roleLabel="Customer" items={items}>
      {children}
      <ChatWidget />
    </DashboardShell>
  );
}
