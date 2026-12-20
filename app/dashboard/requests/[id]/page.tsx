"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CreditCard, Loader2, Phone, XCircle } from "lucide-react";
import { toast } from "sonner";

import { RequestItemsTable } from "@/components/requests/request-items-table";
import { StatusTimeline } from "@/components/requests/status-timeline";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ErrorState } from "@/components/shared/empty-state";
import { PaymentBadge, StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@/hooks/use-query";
import { api } from "@/lib/api";
import { CUSTOMER_CANCELLABLE } from "@/lib/constants";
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

export default function RequestDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: r, loading, error, refetch } = useQuery<CollectionRequest>(`/requests/${id}`);
  const [paying, setPaying] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  async function pay() {
    setPaying(true);
    try {
      const res = await api<{ url: string }>("/payments/session", {
        method: "POST",
        body: { requestId: id },
      });
      window.location.href = res.url; // redirect to the payment gateway
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not start payment");
      setPaying(false);
    }
  }

  async function cancel() {
    setCancelling(true);
    try {
      await api(`/requests/${id}/cancel`, { method: "PATCH" });
      toast.success("Request cancelled");
      await refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not cancel request");
    } finally {
      setCancelling(false);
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
  if (error || !r) {
    return <ErrorState message={error?.message ?? "Request not found"} onRetry={refetch} />;
  }

  const canCancel = CUSTOMER_CANCELLABLE.includes(r.status);
  const canPay = r.status === "AWAITING_PAYMENT" && r.paymentStatus !== "PAID";
  const totalActual = r.items.reduce((s, i) => s + (i.actualWeight ?? 0), 0);
  const totalEst = r.items.reduce((s, i) => s + i.estimatedWeight, 0);
  const recyclable = r.items.reduce((s, i) => s + (i.recyclableWeight ?? 0), 0);
  const nonRecyclable = r.items.reduce((s, i) => s + (i.nonRecyclableWeight ?? 0), 0);
  const hasRecycling = r.items.some((i) => i.processingStatus === "PROCESSED");

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-3 -ml-2">
        <Link href="/dashboard/requests">
          <ArrowLeft /> Back to requests
        </Link>
      </Button>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">{r.requestNumber}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status={r.status} />
            <PaymentBadge status={r.paymentStatus} />
            <span className="text-sm text-muted-foreground">Created {fmtDateTime(r.createdAt)}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {canPay && (
            <Button size="lg" onClick={pay} disabled={paying}>
              {paying ? <Loader2 className="animate-spin" /> : <CreditCard />}
              {r.paymentStatus === "FAILED" ? "Retry payment" : "Pay now"} · {money(r.finalFee)}
            </Button>
          )}
          {canCancel && (
            <ConfirmDialog
              trigger={
                <Button variant="outline" disabled={cancelling}>
                  <XCircle /> Cancel request
                </Button>
              }
              title="Cancel this request?"
              description="This cannot be undone. You can only cancel before collection has started."
              confirmLabel="Yes, cancel request"
              onConfirm={cancel}
            />
          )}
        </div>
      </div>

      {canPay && (
        <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Your waste has been collected. The final fee is <b>{money(r.finalFee)}</b> based on{" "}
          <b>{kg(totalActual)}</b> collected.
          {r.paymentStatus === "FAILED" && " Your last payment attempt did not go through. You can try again."}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="gap-0 overflow-hidden py-0">
            <CardHeader className="border-b py-4">
              <CardTitle>Waste categories</CardTitle>
            </CardHeader>
            <RequestItemsTable items={r.items} showRecycling={r.status === "PAID" || r.status === "COMPLETED"} />
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pickup &amp; collection</CardTitle>
            </CardHeader>
            <CardContent className="divide-y">
              <Row label="Pickup address">{r.pickupAddress}</Row>
              <Row label="Area">{r.areaName}</Row>
              <Row label="Preferred pickup">
                {fmtDate(r.preferredDate)} · {r.preferredTimeSlot}
              </Row>
              <Row label="Scheduled pickup">
                {r.scheduledDate ? `${fmtDate(r.scheduledDate)} · ${r.scheduledTimeSlot}` : "Not scheduled yet"}
              </Row>
              {r.instructions && <Row label="Your instructions">{r.instructions}</Row>}
              <Row label="Collected on">{fmtDateTime(r.collectedAt)}</Row>
              <Row label="Collection notes">{r.collectionNotes || "—"}</Row>
            </CardContent>
            {r.collectionProof && (
              <CardContent>
                <p className="mb-2 text-sm font-medium">Collection proof</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={r.collectionProof}
                  alt="Collection proof"
                  className="aspect-video w-full max-w-sm rounded-xl border object-cover"
                />
              </CardContent>
            )}
          </Card>

          {hasRecycling && (
            <Card>
              <CardHeader>
                <CardTitle>Recycling summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-secondary p-4">
                    <p className="text-xs text-muted-foreground">Collected</p>
                    <p className="text-xl font-bold">{kg(totalActual)}</p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 p-4">
                    <p className="text-xs text-emerald-700">Recycled</p>
                    <p className="text-xl font-bold text-emerald-800">{kg(recyclable)}</p>
                  </div>
                  <div className="rounded-xl bg-amber-50 p-4">
                    <p className="text-xs text-amber-700">Non-recyclable</p>
                    <p className="text-xl font-bold text-amber-800">{kg(nonRecyclable)}</p>
                  </div>
                </div>
                {totalActual > 0 && (
                  <p className="mt-4 text-sm text-muted-foreground">
                    {Math.round((recyclable / totalActual) * 100)}% of your waste was recycled. Thank you!
                  </p>
                )}
              </CardContent>
            </Card>
          )}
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
              <CardTitle>Fees &amp; weight</CardTitle>
            </CardHeader>
            <CardContent className="divide-y">
              <Row label="Estimated weight">{kg(totalEst)}</Row>
              <Row label="Actual weight">{totalActual > 0 ? kg(totalActual) : "—"}</Row>
              <Row label="Estimated fee">{money(r.estimatedFee)}</Row>
              <Row label="Final fee">
                {r.finalFee !== undefined ? <span className="text-primary">{money(r.finalFee)}</span> : "—"}
              </Row>
              <Row label="Payment status">
                <PaymentBadge status={r.paymentStatus} />
              </Row>
              <Row label="Collection status">
                <StatusBadge status={r.status} />
              </Row>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Assigned operator</CardTitle>
            </CardHeader>
            <CardContent>
              {r.operator ? (
                <div className="space-y-1 text-sm">
                  <p className="font-semibold">{r.operator.name}</p>
                  {r.operator.phone && (
                    <a
                      href={`tel:${r.operator.phone}`}
                      className="flex items-center gap-1.5 text-primary hover:underline"
                    >
                      <Phone className="size-3.5" /> {r.operator.phone}
                    </a>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">An operator will be assigned after approval.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
