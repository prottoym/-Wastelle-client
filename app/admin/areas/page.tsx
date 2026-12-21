"use client";

import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, MapPinned, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { Field } from "@/components/shared/field";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useDebounced, useQuery } from "@/hooks/use-query";
import { api } from "@/lib/api";
import { areaSchema, type AreaValues } from "@/lib/validations";
import type { Paginated, ServiceArea } from "@/types";

function AreaDialog({
  open,
  onOpenChange,
  area,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  area: ServiceArea | null;
  onSaved: () => void;
}) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AreaValues>({
    resolver: zodResolver(areaSchema),
    defaultValues: { name: "", city: "", description: "", isActive: true },
  });

  useEffect(() => {
    if (open) {
      reset(
        area
          ? { name: area.name, city: area.city, description: area.description, isActive: area.isActive }
          : { name: "", city: "", description: "", isActive: true },
      );
    }
  }, [open, area, reset]);

  async function onSubmit(v: AreaValues) {
    try {
      if (area) await api(`/areas/${area._id}`, { method: "PUT", body: v });
      else await api("/areas", { method: "POST", body: v });
      toast.success(area ? "Area updated" : "Area created");
      onOpenChange(false);
      onSaved();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save area");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{area ? "Edit service area" : "New service area"}</DialogTitle>
          <DialogDescription>Customers can only request pickups from active areas.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Area name" htmlFor="a-name" error={errors.name?.message} required>
            <Input id="a-name" {...register("name")} aria-invalid={!!errors.name} />
          </Field>
          <Field label="City / district" htmlFor="a-city" error={errors.city?.message} required>
            <Input id="a-city" {...register("city")} aria-invalid={!!errors.city} />
          </Field>
          <Field label="Short description" htmlFor="a-desc" error={errors.description?.message} required>
            <Textarea id="a-desc" rows={3} {...register("description")} aria-invalid={!!errors.description} />
          </Field>
          <Controller
            control={control}
            name="isActive"
            render={({ field }) => (
              <div className="flex items-center justify-between rounded-xl bg-muted px-4 py-3">
                <p className="text-sm font-semibold">Active</p>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </div>
            )}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="animate-spin" />} {area ? "Save changes" : "Create area"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminAreasPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const debounced = useDebounced(search);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceArea | null>(null);

  const { data, loading, error, refetch } = useQuery<Paginated<ServiceArea>>("/admin/areas", {
    query: { search: debounced, status, page, limit: 10 },
  });
  const items = data?.items ?? [];

  async function toggle(a: ServiceArea) {
    try {
      await api(`/areas/${a._id}`, { method: "PUT", body: { isActive: !a.isActive } });
      toast.success(a.isActive ? "Area deactivated" : "Area activated");
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update area");
    }
  }

  async function remove(a: ServiceArea) {
    try {
      await api(`/areas/${a._id}`, { method: "DELETE" });
      toast.success("Area deleted");
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete area (it may be in use)");
    }
  }

  return (
    <>
      <PageHeader
        title="Service areas"
        description="Areas where Wastelle collects waste."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            <Plus /> Add area
          </Button>
        }
      />
      <Card className="gap-0 overflow-hidden py-0">
        <div className="grid gap-3 border-b p-4 sm:grid-cols-3">
          <div className="relative sm:col-span-2">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search by area or city…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <Select
            value={status}
            onValueChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {error ? (
          <div className="p-6">
            <ErrorState message={error.message} onRetry={refetch} />
          </div>
        ) : loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={MapPinned} title="No service areas" description="Add an area so customers can request pickups." />
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Area</TableHead>
                  <TableHead>City / district</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((a) => (
                  <TableRow key={a._id}>
                    <TableCell className="font-semibold">{a.name}</TableCell>
                    <TableCell>{a.city}</TableCell>
                    <TableCell className="max-w-xs truncate text-muted-foreground">{a.description}</TableCell>
                    <TableCell>
                      <Switch checked={a.isActive} onCheckedChange={() => toggle(a)} aria-label="Toggle active" />
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="icon"
                          className="size-8"
                          aria-label="Edit"
                          onClick={() => {
                            setEditing(a);
                            setOpen(true);
                          }}
                        >
                          <Pencil />
                        </Button>
                        <ConfirmDialog
                          trigger={
                            <Button variant="outline" size="icon" className="size-8 text-destructive" aria-label="Delete">
                              <Trash2 />
                            </Button>
                          }
                          title={`Delete “${a.name}”?`}
                          description="Only areas not used by any request can be deleted. Otherwise deactivate it."
                          confirmLabel="Delete"
                          onConfirm={() => remove(a)}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {data && (
              <Pagination
                page={data.meta.page}
                totalPages={data.meta.totalPages}
                total={data.meta.total}
                onPageChange={setPage}
              />
            )}
          </>
        )}
      </Card>
      <AreaDialog open={open} onOpenChange={setOpen} area={editing} onSaved={refetch} />
    </>
  );
}
