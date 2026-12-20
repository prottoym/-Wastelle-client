"use client";

import Link from "next/link";
import { ShieldX } from "lucide-react";

import { ErrorScreen } from "@/components/shared/error-screen";
import { Button } from "@/components/ui/button";
import { useRole } from "@/hooks/use-role";

export default function AccessDeniedPage() {
  const { home, isLoggedIn } = useRole();
  return (
    <ErrorScreen
      code="403"
      icon={ShieldX}
      title="Access denied"
      message="Your account doesn't have permission to open this page."
      actions={
        <>
          <Button asChild>
            <Link href={isLoggedIn ? home : "/login"}>
              {isLoggedIn ? "Go to my dashboard" : "Login"}
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Back to home</Link>
          </Button>
        </>
      }
    />
  );
}
