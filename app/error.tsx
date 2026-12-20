"use client";

import Link from "next/link";
import { ServerCrash } from "lucide-react";

import { ErrorScreen } from "@/components/shared/error-screen";
import { Button } from "@/components/ui/button";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <ErrorScreen
      code="500"
      icon={ServerCrash}
      title="Something went wrong"
      message="We hit an unexpected problem on our side. Please try again in a moment."
      actions={
        <>
          <Button onClick={reset}>Try again</Button>
          <Button asChild variant="outline">
            <Link href="/">Back to home</Link>
          </Button>
        </>
      }
    />
  );
}
