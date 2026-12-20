"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Field } from "@/components/shared/field";
import { ImageUpload } from "@/components/shared/image-upload";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useQuery } from "@/hooks/use-query";
import { useRole } from "@/hooks/use-role";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { profileSchema, type ProfileValues } from "@/lib/validations";

interface Me {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  image?: string;
}

/** Shared by customer, operator and admin. Email is read-only; role can't be changed. */
export function ProfileForm() {
  const { role } = useRole();
  const { data, loading, refetch } = useQuery<Me>("/users/me");
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({ resolver: zodResolver(profileSchema) });

  useEffect(() => {
    if (data) {
      reset({
        name: data.name,
        phone: data.phone ?? "",
        address: data.address ?? "",
        image: data.image ?? "",
      });
    }
  }, [data, reset]);

  async function onSubmit(values: ProfileValues) {
    try {
      await api("/users/me", {
        method: "PATCH",
        body: {
          name: values.name,
          phone: values.phone,
          address: values.address,
          image: values.image,
        },
      });
      toast.success("Profile updated");
      await refetch();
      // refresh the cached Better Auth session so the navbar shows new name/photo
      await authClient.getSession({ query: { disableCookieCache: true } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update profile");
    }
  }

  return (
    <>
      <PageHeader title="My Profile" description="View and update your personal information." />
      {loading ? (
        <Skeleton className="h-96 w-full max-w-3xl" />
      ) : (
        <div className="grid max-w-4xl gap-6 lg:grid-cols-3">
          <Card className="h-fit lg:col-span-1">
            <CardHeader>
              <CardTitle>Profile photo</CardTitle>
              <CardDescription>Optional. JPG, PNG or WEBP.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ImageUpload
                value={watch("image")}
                onChange={(url) => setValue("image", url, { shouldDirty: true })}
                label="Upload photo"
              />
              <div className="flex items-center justify-between rounded-lg bg-muted px-3 py-2 text-sm">
                <span className="text-muted-foreground">Account role</span>
                <Badge variant="secondary" className="capitalize">
                  {role}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Personal information</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                <Field label="Full name" htmlFor="name" error={errors.name?.message} required>
                  <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
                </Field>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Email" htmlFor="email" hint="Email cannot be changed.">
                    <Input id="email" value={data?.email ?? ""} readOnly disabled />
                  </Field>
                  <Field label="Phone number" htmlFor="phone" error={errors.phone?.message} required>
                    <Input id="phone" type="tel" {...register("phone")} aria-invalid={!!errors.phone} />
                  </Field>
                </div>
                <Field label="Address" htmlFor="address" error={errors.address?.message}>
                  <Textarea id="address" rows={3} {...register("address")} />
                </Field>
                <Button type="submit" disabled={isSubmitting || !isDirty}>
                  {isSubmitting && <Loader2 className="animate-spin" />} Save changes
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
