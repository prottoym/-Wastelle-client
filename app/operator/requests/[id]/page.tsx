"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Loader2, Phone } from "lucide-react";
import { toast } from "sonner";

import { RequestItemsTable } from "@/components/requests/request-items-table";
import { StatusTimeline } from "@/components/requests/status-timeline";
import { ErrorState } from "@/components/shared/empty-state";
import { Field } from "@/components/shared/field";
import { ImageUpload } from "@/components/shared/image-upload";
import { PaymentBadge, StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useQuery } from "@/hooks/use-query";
import { api } from "@/lib/api";
import { TIME_SLOTS } from "@/lib/constants";
import { fmtDate, fmtDateTime, kg, money } from "@/lib/format";
import type { CollectionRequest } from "@/types";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 text-sm">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{children}</span>
    </div>
  );
}

export default function OperatorRequestPage() {
  const { id } = useParams<{ id: string }>();
  const { data: r, loading, error, refetch } = useQuery<CollectionRequest>(`/operator/requests/${id}`);

  // schedule form
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [scheduling, setScheduling] = useState(false);
  const [scheduleErr, setScheduleErr] = useState<{ date?: string; slot?: string }>({});

  // collection form
  const [weights, setWeights] = useState<Record<string, string>>({});
  const [weightErr, setWeightErr] = useState<Record<string, string>>({});
  const [proof, setProof] = useState("");
  const [notes, setNotes] = useState("");
  const [collectedAt, setCollectedAt] = useState(new Date().toISOString().split("T")[0]);
  const [collecting, setCollecting] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  async function saveSchedule() {
    const errs: { date?: string; slot?: string } = {};
    if (!date) errs.date = "Select a pickup date";
    else if (date < today) errs.date = "Date cannot be in the past";
    if (!slot) errs.slot = "Select a time slot";
    setScheduleErr(errs);
    if (Object.keys(errs).length) return;
    setScheduling(true);
    try {
      await api(`/operator/requests/${id}/schedule`, { method: "PATCH", body: { date, timeSlot: slot } });
      toast.success("Pickup scheduled. The customer has been notified.");
      await refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save schedule");
    } finally {
      setScheduling(false);
    }
  }

  async function saveCollection() {
    if (!r) return;
    const errs: Record<string, string> = {};
    for (const i of r.items) {
      const w = parseFloat(weights[i.category] ?? "");
      if (!Number.isFinite(w) || w < 0) errs[i.category] = "Enter the actual weight (0 or more)";
      else if (w > 10000) errs[i.category] = "Weight looks too large";
    }
    setWeightErr(errs);
    if (Object.keys(errs).length) return;
    if (!collectedAt) return toast.error("Select the collection date");

    setCollecting(true);
    try {
      await api(`/operator/requests/${id}/collect`, {
        method: "PATCH",
        body: {
          items: r.items.map((i) => ({ category: i.category, actualWeight: parseFloat(weights[i.category]) })),
          collectionProof: proof || undefined,
          collectionNotes: notes || undefined,
          collectedAt,
        },
      });
      toast.success("Collection recorded. The final fee was calculated.");
      await refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save collection");
    } finally {
      setCollecting(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-96 lg:col-span-2" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }
  if (error || !r) return <ErrorState message={error?.message ?? "Request not found"} onRetry={refetch} />;

  const totalActual = r.items.reduce((s, i) => s + (i.actualWeight ?? 0), 0);
  const liveFee = r.items.reduce((s, i) => s + (parseFloat(weights[i.category] ?? "") || 0) * i.unitPrice, 0);

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-3 -ml-2">
        <Link href="/operator/requests">
          <ArrowLeft /> Back to assigned requests
        </Link>
      </Button>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">{r.requestNumber}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status={r.status} />
            <PaymentBadge status={r.paymentStatus} />
          </div>
        </div>
        {r.status === "PAID" && (
          <Button asChild>
            <Link href={`/operator/recycling?request=${r._id}`}>Record recycling</Link>
          </Button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Step 1 */}
          <Card>
            <CardHeader>
              <CardTitle>1. Request information</CardTitle>
            </CardHeader>
            <CardContent className="divide-y">
              <Row label="Customer">{r.customer?.name}</Row>
              <Row label="Phone">
                {r.customer?.phone ? (
                  <a href={`tel:${r.customer.phone}`} className="inline-flex items-center gap-1.5 text-primary hover:underline">
                    <Phone className="size-3.5" /> {r.customer.phone}
                  </a>
                ) : (
                  "—"
                )}
              </Row>
              <Row label="Pickup address">{r.pickupAddress}</Row>
              <Row label="Area">{r.areaName}</Row>
              <Row label="Preferred pickup">
                {fmtDate(r.preferredDate)} · {r.preferredTimeSlot}
              </Row>
              <Row label="Customer instructions">{r.instructions || "—"}</Row>
            </CardContent>
            <CardContent className="px-0">
              <RequestItemsTable items={r.items} showRecycling={false} />
            </CardContent>
          </Card>

          {/* Step 2 */}
          <Card>
            <CardHeader>
              <CardTitle>2. Confirm pickup schedule</CardTitle>
              <CardDescription>
                {r.scheduledDate
                  ? `Scheduled for ${fmtDate(r.scheduledDate)} · ${r.scheduledTimeSlot}`
                  : "Choose the confirmed date and time slot."}
              </CardDescription>
            </CardHeader>
            {r.status === "APPROVED" || r.status === "SCHEDULED" ? (
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Pickup date" htmlFor="sdate" error={scheduleErr.date} required>
                    <Input
                      id="sdate"
                      type="date"
                      min={today}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      aria-invalid={!!scheduleErr.date}
                    />
                  </Field>
                  <Field label="Time slot" error={scheduleErr.slot} required>
                    <Select value={slot} onValueChange={setSlot}>
                      <SelectTrigger aria-invalid={!!scheduleErr.slot}>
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
                </div>
                <Button onClick={saveSchedule} disabled={scheduling}>
                  {scheduling && <Loader2 className="animate-spin" />}
                  {r.status === "SCHEDULED" ? "Update schedule" : "Save schedule"}
                </Button>
              </CardContent>
            ) : null}
          </Card>

          {/* Step 3 */}
          <Card>
            <CardHeader>
              <CardTitle>3. Record waste collection</CardTitle>
              <CardDescription>
                {r.status === "SCHEDULED"
                  ? "Enter the actual weight for each category after collecting."
                  : r.status === "APPROVED"
                    ? "Confirm the pickup schedule first."
                    : r.collectedAt
                      ? `Collected on ${fmtDateTime(r.collectedAt)}`
                      : "Not available for this status."}
              </CardDescription>
            </CardHeader>
            {r.status === "SCHEDULED" && (
              <CardContent className="space-y-5">
                {r.items.map((i) => (
                  <Field
                    key={i.category}
                    label={`${i.categoryName} — actual weight (kg)`}
                    htmlFor={`aw-${i.category}`}
                    hint={`Customer estimated ${kg(i.estimatedWeight)} · ${money(i.unitPrice)}/kg`}
                    error={weightErr[i.category]}
                    required
                  >
                    <Input
                      id={`aw-${i.category}`}
                      type="number"
                      min="0"
                      step="0.01"
                      inputMode="decimal"
                      value={weights[i.category] ?? ""}
                      onChange={(e) => setWeights((w) => ({ ...w, [i.category]: e.target.value }))}
                      aria-invalid={!!weightErr[i.category]}
                    />
                  </Field>
                ))}
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Collection date" htmlFor="cdate" required>
                    <Input
                      id="cdate"
                      type="date"
                      max={today}
                      value={collectedAt}
                      onChange={(e) => setCollectedAt(e.target.value)}
                    />
                  </Field>
                  <div>
                    <p className="mb-1.5 text-sm font-medium">Collection proof (optional)</p>
                    <ImageUpload value={proof} onChange={setProof} label="Upload proof photo" />
                  </div>
                </div>
                <Field label="Collection notes (optional)" htmlFor="notes">
                  <Textarea id="notes" rows={3} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} />
                </Field>
                <div className="flex flex-col gap-3 rounded-xl bg-secondary p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Preview of final fee</p>
                    <p className="text-xl font-bold text-primary">{money(liveFee)}</p>
                    <p className="text-xs text-muted-foreground">
                      The system recalculates this on the server from the saved prices. You can&apos;t change prices.
                    </p>
                  </div>
                  <Button onClick={saveCollection} disabled={collecting}>
                    {collecting && <Loader2 className="animate-spin" />} Submit collection
                  </Button>
                </div>
              </CardContent>
            )}
            {r.collectedAt && r.status !== "SCHEDULED" && (
              <CardContent>
                <RequestItemsTable items={r.items} showRecycling={false} />
                {r.collectionNotes && <p className="mt-3 text-sm text-muted-foreground">Notes: {r.collectionNotes}</p>}
                {r.collectionProof && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.collectionProof} alt="Collection proof" className="mt-3 aspect-video w-full max-w-xs rounded-xl border object-cover" />
                )}
              </CardContent>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <StatusTimeline request={r} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Fee</CardTitle>
            </CardHeader>
            <CardContent className="divide-y">
              <Row label="Estimated fee">{money(r.estimatedFee)}</Row>
              <Row label="Actual weight">{totalActual > 0 ? kg(totalActual) : "—"}</Row>
              <Row label="Final fee">
                {r.finalFee !== undefined ? <span className="text-primary">{money(r.finalFee)}</span> : "—"}
              </Row>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
