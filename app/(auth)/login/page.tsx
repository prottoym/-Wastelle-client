"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { GoogleButton } from "@/components/auth/google-button";
import { Field } from "@/components/shared/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient, signIn } from "@/lib/auth-client";
import { ROLE_HOME } from "@/lib/constants";
import { loginSchema, type LoginValues } from "@/lib/validations";
import type { Role } from "@/types";

function LoginForm() {
  const params = useSearchParams();
  const [show, setShow] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginValues) {
    const { data, error } = await signIn.email({ email: values.email, password: values.password });
    if (error) {
      toast.error(error.message ?? "Invalid email or password");
      return;
    }
    // The cached session can still be empty right after sign-in, so skip the cache
    // and fall back to the user returned by the sign-in call itself.
    const session = await authClient.getSession({ query: { disableCookieCache: true } });
    const user = (session.data?.user ?? data?.user) as { role?: Role; isActive?: boolean } | undefined;
    if (user?.isActive === false) {
      await authClient.signOut();
      toast.error("Your account has been deactivated. Please contact support.");
      return;
    }
    const role = (user?.role ?? "customer") as Role;
    const home = ROLE_HOME[role];
    const redirect = params.get("redirect");
    // only honour the redirect if it belongs to the user's own area
    const target = redirect && redirect.startsWith(home) ? redirect : home;
    toast.success("Welcome back!");
    // Full page navigation: guarantees the new session cookie is sent to the server.
    window.location.assign(target);
  }

  return (
    <>
      <h1 className="text-3xl font-bold">Welcome back</h1>
      <p className="mt-2 text-muted-foreground">Log in to manage your waste collection.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5" noValidate>
        <Field label="Email address" htmlFor="email" error={errors.email?.message} required>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
            {...register("email")}
          />
        </Field>
        <Field label="Password" htmlFor="password" error={errors.password?.message} required>
          <div className="relative">
            <Input
              id="password"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              className="pr-10"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />} Log in
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wide text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
      </div>
      <GoogleButton />

      <p className="mt-8 text-center text-sm text-muted-foreground">
        New to Wastelle?{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
