import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

export function ErrorScreen({
  code,
  title,
  message,
  icon: Icon,
  actions,
}: {
  code: string;
  title: string;
  message: string;
  icon: LucideIcon;
  actions?: React.ReactNode;
}) {
  return (
    <div className="bg-grain flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-3xl bg-primary text-primary-foreground shadow-lg">
          <Icon className="size-10" />
        </div>
        <p className="font-display text-7xl font-bold text-primary">{code}</p>
        <h1 className="mt-2 text-2xl font-bold">{title}</h1>
        <p className="mt-3 text-muted-foreground">{message}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {actions ?? (
            <Button asChild>
              <Link href="/">Back to home</Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
