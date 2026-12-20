import Link from "next/link";
import { LockKeyhole } from "lucide-react";

import { ErrorScreen } from "@/components/shared/error-screen";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Unauthorized" };

export default function UnauthorizedPage() {
  return (
    <ErrorScreen
      code="401"
      icon={LockKeyhole}
      title="Please sign in"
      message="You need to be logged in to view this page."
      actions={
        <>
          <Button asChild>
            <Link href="/login">Login</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/register">Create account</Link>
          </Button>
        </>
      }
    />
  );
}
