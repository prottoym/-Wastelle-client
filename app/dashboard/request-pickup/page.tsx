"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Loader2, Recycle } from "lucide-react";
import { toast } from "sonner";

import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { Field } from "@/components/shared/field";
import { ImageUpload } from "@/components/shared/image-upload";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useQuery } from "@/hooks/use-query";
import { api } from "@/lib/api";
import { TIME_SLOTS } from "@/lib/constants";
import { fmtDate, kg, money } from "@/lib/format";
import { cn } from "@/lib/utils";
import { pickupInfoSchema, type PickupInfoValues } from "@/lib/validations";
import type { CollectionRequest, ServiceArea, WasteCategory } from "@/types";

interface ItemDraft {
  weight: string; // keep as string for the input
  description: string;
  image: string;
}

const STEPS = ["Categories", "Quantities", "Pickup info", "Review"];

export default function RequestPickupPage() {
  const router = useRouter();
  const cats = useQuery<WasteCategory[]>("/categories", { query: { active: true } });
  const areasQ = useQuery<ServiceArea[]>("/areas", { query: { active: true } });

  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [items, setItems] = useState<Record<string, ItemDraft>>({});
  const [itemErrors, setItemErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<CollectionRequest | null>(null);

  const categories = useMemo(
    () => (Array.isArray(cats.data) ? cats.data : []).filter((c) => c.isActive !== false),
    [cats.data],
  );
  const areas = useMemo(
    () => (Array.isArray(areasQ.data) ? areasQ.data : []).filter((a) => a.isActive !== false),
    [areasQ.data],
  );

  const form = useForm<PickupInfoValues>({
    resolver: zodResolver(pickupInfoSchema),
    defaultValues: {
      pickupAddress: "",
      area: "",
      preferredDate: "",
      preferredTimeSlot: "",
      instructions: "",
    },
  });
  const pickup = form.watch();

  const chosen = categories.filter((c) => selected.includes(c._id));
  const lines = chosen.map((c) => {
    const w = parseFloat(items[c._id]?.weight ?? "") || 0;
    return { category: c, weight: w, subtotal: w * c.pricePerKg };
  });
  const totalWeight = lines.reduce((s, l) => s + l.weight, 0);
  const estimate = lines.reduce((s, l) => s + l.subtotal, 0);
  const today = new Date().toISOString().split("T")[0];

  function toggle(id: string) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
    setItems((it) => (it[id] ? it : { ...it, [id]: { weight: "", description: "", image: "" } }));
  }

  function patchItem(id: string, patch: Partial<ItemDraft>) {
    setItems((it) => ({ ...it, [id]: { ...it[id], ...patch } }));
  }

  function validateQuantities() {
    const errs: Record<string, string> = {};
    for (const id of selected) {
      const w = parseFloat(items[id]?.weight ?? "");
      if (!Number.isFinite(w) || w <= 0) errs[id] = "Enter an estimated weight greater than 0";
      else if (w > 10000) errs[id] = "Weight looks too large. Please check the value";
    }
    setItemErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function next() {
    if (step === 0) {
      if (selected.length === 0) return toast.error("Select at least one waste category.");
    }
    if (step === 1 && !validateQuantities()) return;
    if (step === 2) {
      const ok = await form.trigger();
      if (!ok) return;
    }
    setStep((s) => s + 1);
  }

  async function submit() {
    setSubmitting(true);
    try {
      const values = form.getValues();
      const res = await api<CollectionRequest>("/requests", {
        method: "POST",
        body: {
          items: chosen.map((c) => ({
            category: c._id,
            estimatedWeight: parseFloat(items[c._id].weight),
            description: items[c._id].description || undefined,
            image: items[c._id].image || undefined,
          })),
          ...values,
          instructions: values.instructions || undefined,
        },
      });
      setCreated(res);
      toast.success("Pickup request submitted!");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not submit request");
    } finally {
      setSubmitting(false);
    }
  }

  if (created) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <CardContent className="py-10">
          <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <CheckCircle2 className="size-9" />
          </div>
          <h1 className="text-2xl font-bold">Request submitted!</h1>
          <p className="mt-2 text-muted-foreground">
            Your request number is{" "}
            <span className="font-bold text-foreground">{created.requestNumber}</span>. Our team will review it
            and assign an operator shortly. We&apos;ll notify you.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button onClick={() => router.push(`/dashboard/requests/${created._id}`)}>View request</Button>
            <Button variant="outline" onClick={() => router.push("/dashboard")}>
              Back to dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <PageHeader title="Request waste pickup" description="Tell us what you have and when we should come." />

      {/* stepper */}
      <ol className="mb-8 flex items-center gap-2 overflow-x-auto pb-1">
        {STEPS.map((label, i) => (
          <li key={label} className="flex shrink-0 items-center gap-2">
            <span
              className={cn(
                "flex size-8 items-center justify-center rounded-full text-sm font-bold",
                i < step && "bg-primary text-primary-foreground",
                i === step && "bg-accent text-accent-foreground ring-4 ring-accent/40",
                i > step && "bg-muted text-muted-foreground",
              )}
            >
              {i < step ? <Check className="size-4" /> : i + 1}
            </span>
            <span className={cn("text-sm font-medium", i > step && "text-muted-foreground")}>{label}</span>
            {i < STEPS.length - 1 && <span className="mx-1 h-px w-6 bg-border sm:w-10" />}
          </li>
        ))}
      </ol>

      {/* Step 1 */}
      {step === 0 &&
        (cats.error ? (
          <ErrorState message={cats.error.message} onRetry={cats.refetch} />
        ) : cats.loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <EmptyState title="No categories available" description="Please try again later." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => {
              const on = selected.includes(c._id);
              return (
                <button
                  key={c._id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(c._id)}
                  className={cn(
                    "flex items-center gap-4 rounded-2xl border bg-card p-4 text-left transition-all hover:shadow-md",
                    on && "border-primary ring-2 ring-primary/30",
                  )}
                >
                  <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                    {c.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.image} alt={c.name} className="size-full object-cover" />
                    ) : (
                      <div className="flex size-full items-center justify-center">
                        <Recycle className="size-6 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{c.name}</p>
                    <p className="text-sm font-semibold text-primary">{money(c.pricePerKg)}/kg</p>
                  </div>
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-md border border-input bg-card",
                      on && "border-primary bg-primary text-primary-foreground",
                    )}
                  >
                    {on && <Check className="size-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
        ))}

      {/* Step 2 */}
      {step === 1 && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Estimated weights are only used for planning and the initial price. The operator records the actual
            weight after collection.
          </p>
          {chosen.map((c) => (
            <Card key={c._id} className="p-0">
              <CardContent className="grid gap-5 p-5 md:grid-cols-3">
                <div className="space-y-4 md:col-span-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold">{c.name}</h3>
                    <span className="text-sm font-semibold text-primary">{money(c.pricePerKg)}/kg</span>
                  </div>
                  <Field
                    label="Estimated weight (kg)"
                    htmlFor={`w-${c._id}`}
                    error={itemErrors[c._id]}
                    required
                  >
                    <Input
                      id={`w-${c._id}`}
                      type="number"
                      min="0"
                      step="0.1"
                      inputMode="decimal"
                      placeholder="e.g. 5"
                      value={items[c._id]?.weight ?? ""}
                      aria-invalid={!!itemErrors[c._id]}
                      onChange={(e) => patchItem(c._id, { weight: e.target.value })}
                    />
                  </Field>
                  <Field label="Description (optional)" htmlFor={`d-${c._id}`}>
                    <Textarea
                      id={`d-${c._id}`}
                      rows={2}
                      maxLength={300}
                      placeholder="e.g. Clean PET bottles in two bags"
                      value={items[c._id]?.description ?? ""}
                      onChange={(e) => patchItem(c._id, { description: e.target.value })}
                    />
                  </Field>
                </div>
                <div>
                  <p className="mb-1.5 text-sm font-medium">Waste photo (optional)</p>
                  <ImageUpload
                    value={items[c._id]?.image}
                    onChange={(url) => patchItem(c._id, { image: url })}
                    label="Add photo"
                  />
                </div>
              </CardContent>
            </Card>
          ))}
          <div className="flex justify-between rounded-xl bg-secondary px-5 py-3 font-semibold">
            <span>Running estimate</span>
            <span className="text-primary">{money(estimate)}</span>
          </div>
        </div>
      )}

      {/* Step 3 */}
      {step === 2 && (
        <Card>
          <CardContent className="space-y-5">
            <Field label="Pickup address" htmlFor="pickupAddress" error={form.formState.errors.pickupAddress?.message} required>
              <Textarea
                id="pickupAddress"
                rows={3}
                placeholder="House, road, landmark…"
                {...form.register("pickupAddress")}
                aria-invalid={!!form.formState.errors.pickupAddress}
              />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="City / area" error={form.formState.errors.area?.message} required hint="Only active service areas are listed.">
                <Select
                  value={pickup.area}
                  onValueChange={(v) => form.setValue("area", v, { shouldValidate: true })}
                >
                  <SelectTrigger aria-invalid={!!form.formState.errors.area}>
                    <SelectValue placeholder={areasQ.loading ? "Loading areas…" : "Select area"} />
                  </SelectTrigger>
                  <SelectContent>
                    {areas.map((a) => (
                      <SelectItem key={a._id} value={a._id}>
                        {a.name}, {a.city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Preferred pickup date" htmlFor="preferredDate" error={form.formState.errors.preferredDate?.message} required>
                <Input
                  id="preferredDate"
                  type="date"
                  min={today}
                  {...form.register("preferredDate", {
                    validate: (v) => !v || v >= today || "Date cannot be in the past",
                  })}
                  aria-invalid={!!form.formState.errors.preferredDate}
                />
              </Field>
            </div>
            <Field label="Preferred time slot" error={form.formState.errors.preferredTimeSlot?.message} required>
              <Select
                value={pickup.preferredTimeSlot}
                onValueChange={(v) => form.setValue("preferredTimeSlot", v, { shouldValidate: true })}
              >
                <SelectTrigger aria-invalid={!!form.formState.errors.preferredTimeSlot}>
                  <SelectValue placeholder="Select time slot" />
                </SelectTrigger>
                <SelectContent>
                  {TIME_SLOTS.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Additional instructions (optional)" htmlFor="instructions">
              <Textarea
                id="instructions"
                rows={3}
                maxLength={500}
                placeholder="Gate code, floor, who to call…"
                {...form.register("instructions")}
              />
            </Field>
          </CardContent>
        </Card>
      )}

      {/* Step 4 */}
      {step === 3 && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardContent>
              <h3 className="mb-4 font-display text-lg font-bold">Waste summary</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                      <th className="py-2 pr-3">Category</th>
                      <th className="py-2 pr-3">Est. weight</th>
                      <th className="py-2 pr-3">Unit price</th>
                      <th className="py-2 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lines.map((l) => (
                      <tr key={l.category._id} className="border-b last:border-0">
                        <td className="py-3 pr-3 font-semibold">{l.category.name}</td>
                        <td className="py-3 pr-3">{kg(l.weight)}</td>
                        <td className="py-3 pr-3">{money(l.category.pricePerKg)}/kg</td>
                        <td className="py-3 text-right font-semibold">{money(l.subtotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td className="pt-4 font-bold">Total</td>
                      <td className="pt-4 font-bold">{kg(totalWeight)}</td>
                      <td />
                      <td className="pt-4 text-right text-lg font-bold text-primary">{money(estimate)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                This is an estimate. Your final fee is calculated from the actual collected weight and the price
                per kg saved with your request.
              </p>
            </CardContent>
          </Card>
          <Card className="h-fit">
            <CardContent className="space-y-4 text-sm">
              <h3 className="font-display text-lg font-bold">Pickup details</h3>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Address</p>
                <p className="font-medium">{pickup.pickupAddress}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Area</p>
                <p className="font-medium">
                  {areas.find((a) => a._id === pickup.area)?.name ?? "—"}
                  {areas.find((a) => a._id === pickup.area) && `, ${areas.find((a) => a._id === pickup.area)?.city}`}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Preferred date & time</p>
                <p className="font-medium">
                  {fmtDate(pickup.preferredDate)} · {pickup.preferredTimeSlot}
                </p>
              </div>
              {pickup.instructions && (
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Instructions</p>
                  <p className="font-medium">{pickup.instructions}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* nav */}
      <div className="mt-8 flex justify-between">
        <Button variant="outline" onClick={() => setStep((s) => s - 1)} disabled={step === 0 || submitting}>
          <ArrowLeft /> Back
        </Button>
        {step < 3 ? (
          <Button onClick={next}>
            Continue <ArrowRight />
          </Button>
        ) : (
          <Button onClick={submit} disabled={submitting}>
            {submitting && <Loader2 className="animate-spin" />} Submit request
          </Button>
        )}
      </div>
    </>
  );
}
