"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, Loader2, Pencil, Plus, Search, Trash2, Truck } from "lucide-react";
import { toast } from "sonner";

import { StatusBadge } from "@/components/shared/status-badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { Field } from "@/components/shared/field";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDebounced, useQuery } from "@/hooks/use-query";
import { api } from "@/lib/api";
import { fmtDate, kg } from "@/lib/format";
import {
  operatorSchema,
  operatorUpdateSchema,
  type OperatorUpdateValues,
  type OperatorValues,
} from "@/lib/validations";
import type { CollectionRequest, Operator, Paginated } from "@/types";

function CreateOperatorDialog({
  open,
  onOpenChange,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onSaved: () => void;
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<OperatorValues>({ resolver: zodResolver(operatorSchema) });

  useEffect(() => {
    if (open) reset({ name: "", email: "", phone: "", password: "" });
  }, [open, reset]);

  async function onSubmit(v: OperatorValues) {
    try {
      await api("/admin/operators", { method: "POST", body: v });
      toast.success("Operator account created");
      onOpenChange(false);
      onSaved();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not create operator");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create operator</DialogTitle>
          <DialogDescription>Share the temporary password with the operator securely.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Full name" htmlFor="o-name" error={errors.name?.message} required>
            <Input id="o-name" {...register("name")} aria-invalid={!!errors.name} />
          </Field>
          <Field label="Email" htmlFor="o-email" error={errors.email?.message} required>
            <Input id="o-email" type="email" {...register("email")} aria-invalid={!!errors.email} />
          </Field>
          <Field label="Phone number" htmlFor="o-phone" error={errors.phone?.message} required>
            <Input id="o-phone" type="tel" {...register("phone")} aria-invalid={!!errors.phone} />
          </Field>
          <Field label="Temporary password" htmlFor="o-pass" error={errors.password?.message} required>
            <Input id="o-pass" type="text" autoComplete="off" {...register("password")} aria-invalid={!!errors.password} />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="animate-spin" />} Create operator
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function EditOperatorDialog({
  operator,
  onClose,
  onSaved,
}: {
  operator: Operator | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<OperatorUpdateValues>({ resolver: zodResolver(operatorUpdateSchema) });

  useEffect(() => {
    if (operator) reset({ name: operator.name, phone: operator.phone });
  }, [operator, reset]);

  async function onSubmit(v: OperatorUpdateValues) {
    if (!operator) return;
    try {
      await api(`/admin/operators/${operator._id}`, { method: "PUT", body: v });
      toast.success("Operator updated");
      onClose();
      onSaved();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update operator");
    }
  }

  return (
    <Dialog open={!!operator} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit operator</DialogTitle>
          <DialogDescription>{operator?.email}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Full name" htmlFor="e-name" error={errors.name?.message} required>
            <Input id="e-name" {...register("name")} />
          </Field>
          <Field label="Phone number" htmlFor="e-phone" error={errors.phone?.message} required>
            <Input id="e-phone" type="tel" {...register("phone")} />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="animate-spin" />} Save changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface OperatorDetail extends Operator {
  requests?: CollectionRequest[];
}

function OperatorDetailDialog({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { data, loading } = useQuery<OperatorDetail>(id ? `/admin/operators/${id}` : null);
  return (
    <Dialog open={!!id} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Operator details</DialogTitle>
          <DialogDescription>Profile, statistics and assigned requests.</DialogDescription>
        </DialogHeader>
        {loading || !data ? (
          <Skeleton className="h-56 w-full" />
        ) : (
          <div className="space-y-5">
            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Name</p>
                <p className="font-semibold">{data.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Email</p>
                <p className="break-all font-semibold">{data.email}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Phone</p>
                <p className="font-semibold">{data.phone}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Account</p>
                <Badge variant={data.isActive ? "success" : "neutral"}>
                  {data.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                ["Assigned", data.stats?.assigned ?? 0],
                ["Completed", data.stats?.completed ?? 0],
                ["Collected", kg(data.stats?.collectedKg ?? 0)],
              ].map(([k, v]) => (
                <div key={k as string} className="rounded-xl bg-secondary p-3 text-center">
                  <p className="text-xs text-muted-foreground">{k}</p>
                  <p className="text-lg font-bold">{v}</p>
                </div>
              ))}
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold">Assigned requests</p>
              {data.requests && data.requests.length > 0 ? (
                <ul className="max-h-56 divide-y overflow-y-auto rounded-xl border">
                  {data.requests.map((r) => (
                    <li key={r._id} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
                      <div>
                        <p className="font-semibold">{r.requestNumber}</p>
                        <p className="text-xs text-muted-foreground">
                          {r.customer?.name} · {fmtDate(r.preferredDate)}
                        </p>
                      </div>
                      <StatusBadge status={r.status} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No requests assigned yet.</p>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function AdminOperatorsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const debounced = useDebounced(search);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Operator | null>(null);
  const [viewId, setViewId] = useState<string | null>(null);

  const { data, loading, error, refetch } = useQuery<Paginated<Operator>>("/admin/operators", {
    query: { search: debounced, status, sort, page, limit: 10 },
  });
  const items = data?.items ?? [];

  async function toggle(o: Operator) {
    try {
      await api(`/admin/operators/${o._id}/status`, { method: "PATCH", body: { isActive: !o.isActive } });
      toast.success(o.isActive ? "Operator deactivated" : "Operator activated");
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update status");
    }
  }

  async function remove(o: Operator) {
    try {
      const res = await api<{ deactivated?: boolean }>(`/admin/operators/${o._id}`, { method: "DELETE" });
      toast.success(
        res?.deactivated
          ? "Operator has collection records, so the account was deactivated instead of deleted."
          : "Operator deleted",
      );
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete operator");
    }
  }

  return (
    <>
      <PageHeader
        title="Operators"
        description="Create and manage collection operators. Only admins can create operator accounts."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus /> Add operator
          </Button>
        }
      />
      <Card className="gap-0 overflow-hidden py-0">
        <div className="grid gap-3 border-b p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search by name, email or phone…"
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
              <SelectItem value="all">All accounts</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="name-asc">Name A–Z</SelectItem>
              <SelectItem value="workload-desc">Most assigned</SelectItem>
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
            <EmptyState icon={Truck} title="No operators found" description="Create an operator to start assigning requests." />
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Assigned</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((o) => (
                  <TableRow key={o._id}>
                    <TableCell className="font-semibold">{o.name}</TableCell>
                    <TableCell>{o.email}</TableCell>
                    <TableCell>{o.phone}</TableCell>
                    <TableCell>{o.stats?.assigned ?? 0}</TableCell>
                    <TableCell>
                      <Switch checked={o.isActive} onCheckedChange={() => toggle(o)} aria-label="Toggle active" />
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1.5">
                        <Button variant="outline" size="icon" className="size-8" aria-label="View" onClick={() => setViewId(o._id)}>
                          <Eye />
                        </Button>
                        <Button variant="outline" size="icon" className="size-8" aria-label="Edit" onClick={() => setEditing(o)}>
                          <Pencil />
                        </Button>
                        <ConfirmDialog
                          trigger={
                            <Button variant="outline" size="icon" className="size-8 text-destructive" aria-label="Delete">
                              <Trash2 />
                            </Button>
                          }
                          title={`Delete ${o.name}?`}
                          description="Unused accounts are deleted. Operators with collection records are deactivated instead."
                          confirmLabel="Delete"
                          onConfirm={() => remove(o)}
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

      <CreateOperatorDialog open={createOpen} onOpenChange={setCreateOpen} onSaved={refetch} />
      <EditOperatorDialog operator={editing} onClose={() => setEditing(null)} onSaved={refetch} />
      <OperatorDetailDialog id={viewId} onClose={() => setViewId(null)} />
    </>
  );
}
