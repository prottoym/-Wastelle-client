"use client";

import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, Loader2, Pencil, Plus, Recycle, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { Field } from "@/components/shared/field";
import { ImageUpload } from "@/components/shared/image-upload";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useDebounced, useQuery } from "@/hooks/use-query";
import { api } from "@/lib/api";
import { money } from "@/lib/format";
import { categorySchema, type CategoryValues } from "@/lib/validations";
import type { Paginated, WasteCategory } from "@/types";

function CategoryFormDialog({
  open,
  onOpenChange,
  category,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  category: WasteCategory | null;
  onSaved: () => void;
}) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", description: "", examples: "", pricePerKg: 0, image: "", isActive: true },
  });

  useEffect(() => {
    if (open) {
      reset(
        category
          ? {
              name: category.name,
              description: category.description,
              examples: category.examples?.join(", ") ?? "",
              pricePerKg: category.pricePerKg,
              image: category.image,
              isActive: category.isActive,
            }
          : { name: "", description: "", examples: "", pricePerKg: 0, image: "", isActive: true },
      );
    }
  }, [open, category, reset]);

  async function onSubmit(v: CategoryValues) {
    const body = {
      ...v,
      examples: v.examples
        ? v.examples
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
    };
    try {
      if (category) await api(`/categories/${category._id}`, { method: "PUT", body });
      else await api("/categories", { method: "POST", body });
      toast.success(category ? "Category updated" : "Category created");
      onOpenChange(false);
      onSaved();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save category");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{category ? "Edit category" : "New waste category"}</DialogTitle>
          <DialogDescription>Customers will see active categories when requesting a pickup.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Field label="Category name" htmlFor="c-name" error={errors.name?.message} required>
            <Input id="c-name" {...register("name")} aria-invalid={!!errors.name} />
          </Field>
          <Field label="Description" htmlFor="c-desc" error={errors.description?.message} required>
            <Textarea id="c-desc" rows={3} {...register("description")} aria-invalid={!!errors.description} />
          </Field>
          <Field label="Accepted examples" htmlFor="c-ex" hint="Comma separated, e.g. Bottles, Bags, Containers">
            <Input id="c-ex" {...register("examples")} />
          </Field>
          <Field label="Price per kg (৳)" htmlFor="c-price" error={errors.pricePerKg?.message} required>
            <Input
              id="c-price"
              type="number"
              min="0"
              step="0.01"
              {...register("pricePerKg", { valueAsNumber: true })}
              aria-invalid={!!errors.pricePerKg}
            />
          </Field>
          <Field label="Category image" error={errors.image?.message} required>
            <Controller
              control={control}
              name="image"
              render={({ field }) => <ImageUpload value={field.value} onChange={field.onChange} />}
            />
          </Field>
          <Controller
            control={control}
            name="isActive"
            render={({ field }) => (
              <div className="flex items-center justify-between rounded-xl bg-muted px-4 py-3">
                <div>
                  <p className="text-sm font-semibold">Active</p>
                  <p className="text-xs text-muted-foreground">Inactive categories are hidden from customers.</p>
                </div>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </div>
            )}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="animate-spin" />} {category ? "Save changes" : "Create category"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminCategoriesPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const debounced = useDebounced(search);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<WasteCategory | null>(null);
  const [viewing, setViewing] = useState<WasteCategory | null>(null);

  const { data, loading, error, refetch } = useQuery<Paginated<WasteCategory>>("/admin/categories", {
    query: { search: debounced, status, sort, page, limit: 10 },
  });
  const items = data?.items ?? [];

  async function remove(c: WasteCategory) {
    try {
      const res = await api<{ deactivated?: boolean }>(`/categories/${c._id}`, { method: "DELETE" });
      toast.success(
        res?.deactivated
          ? "Category is used in existing requests, so it was deactivated instead of deleted."
          : "Category deleted",
      );
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete category");
    }
  }

  async function toggle(c: WasteCategory) {
    try {
      await api(`/categories/${c._id}`, { method: "PUT", body: { isActive: !c.isActive } });
      toast.success(c.isActive ? "Category deactivated" : "Category activated");
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update category");
    }
  }

  return (
    <>
      <PageHeader
        title="Waste categories"
        description="Manage what customers can request and how much it costs per kg."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus /> Add category
          </Button>
        }
      />

      <Card className="gap-0 overflow-hidden py-0">
        <div className="grid gap-3 border-b p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search by name…"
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
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest first</SelectItem>
              <SelectItem value="name-asc">Name A–Z</SelectItem>
              <SelectItem value="price-desc">Price: high to low</SelectItem>
              <SelectItem value="price-asc">Price: low to high</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {error ? (
          <div className="p-6">
            <ErrorState message={error.message} onRetry={refetch} />
          </div>
        ) : loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={Recycle} title="No categories found" description="Add your first category to get started." />
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead>Price / kg</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((c) => (
                  <TableRow key={c._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                          {c.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={c.image} alt={c.name} className="size-full object-cover" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold">{c.name}</p>
                          <p className="line-clamp-1 max-w-xs text-xs text-muted-foreground">{c.description}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold">{money(c.pricePerKg)}</TableCell>
                    <TableCell>
                      <Switch checked={c.isActive} onCheckedChange={() => toggle(c)} aria-label="Toggle active" />
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1.5">
                        <Button variant="outline" size="icon" className="size-8" onClick={() => setViewing(c)} aria-label="View">
                          <Eye />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          className="size-8"
                          aria-label="Edit"
                          onClick={() => {
                            setEditing(c);
                            setFormOpen(true);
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
                          title={`Delete “${c.name}”?`}
                          description="Unused categories are deleted. Categories already used in requests are deactivated instead, and existing requests keep their saved data."
                          confirmLabel="Delete"
                          onConfirm={() => remove(c)}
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

      <CategoryFormDialog open={formOpen} onOpenChange={setFormOpen} category={editing} onSaved={refetch} />

      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="max-w-lg p-0">
          {viewing && (
            <>
              <div className="aspect-video w-full overflow-hidden rounded-t-2xl bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {viewing.image && <img src={viewing.image} alt={viewing.name} className="size-full object-cover" />}
              </div>
              <div className="space-y-3 p-6 pt-2">
                <DialogHeader>
                  <DialogTitle>{viewing.name}</DialogTitle>
                  <DialogDescription>{viewing.description}</DialogDescription>
                </DialogHeader>
                <div className="flex items-center gap-3">
                  <Badge variant={viewing.isActive ? "success" : "neutral"}>
                    {viewing.isActive ? "Active" : "Inactive"}
                  </Badge>
                  <span className="font-bold text-primary">{money(viewing.pricePerKg)} / kg</span>
                </div>
                {viewing.examples && viewing.examples.length > 0 && (
                  <p className="text-sm text-muted-foreground">
                    <b className="text-foreground">Examples:</b> {viewing.examples.join(", ")}
                  </p>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
