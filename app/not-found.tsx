import Link from "next/link";
import { SearchX } from "lucide-react";

import { ErrorScreen } from "@/components/shared/error-screen";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <ErrorScreen
      code="404"
      icon={SearchX}
      title="Page not found"
      message="The page you are looking for doesn't exist or may have been moved."
      actions={
        <>
          <Button asChild>
            <Link href="/">Back to home</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/waste-categories">Browse categories</Link>
          </Button>
        </>
      }
    />
  );
}
