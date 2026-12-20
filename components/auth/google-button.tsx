"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { GoogleIcon } from "@/components/shared/social-icons";
import { Button } from "@/components/ui/button";
import { signIn } from "@/lib/auth-client";

export function GoogleButton({ label = "Continue with Google" }: { label?: string }) {
  const [loading, setLoading] = useState(false);

  async function handle() {
    setLoading(true);
    try {
      await signIn.social({ provider: "google", callbackURL: "/auth/redirect" });
    } catch {
      toast.error("Google sign-in failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <Button type="button" variant="outline" size="lg" className="w-full" onClick={handle} disabled={loading}>
      {loading ? <Loader2 className="animate-spin" /> : <GoogleIcon className="size-5" />}
      {label}
    </Button>
  );
}
