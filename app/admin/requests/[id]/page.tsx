"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Loader2, Phone, UserCog, XCircle } from "lucide-react";
import { toast } from "sonner";

import { RequestItemsTable } from "@/components/requests/request-items-table";
import { StatusTimeline } from "@/components/requests/status-timeline";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ErrorState } from "@/components/shared/empty-state";
import { Field } from "@/components/shared/field";
import { PaymentBadge, StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useQuery } from "@/hooks/use-query";
import { api } from "@/lib/api";
import { fmtDate, fmtDateTime, kg, money } from "@/lib/format";
import { rejectSchema } from "@/lib/validations";
import type { CollectionRequest, Operator, Paginated } from "@/types";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 text-sm">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{children}</span>
    </div>
  );
}

export default function AdminRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: r, loading, error, refetch } = useQuery<CollectionRequest>(`/admin/requests/${id}`);
  const opsQ = useQuery<Paginated<Operator>>("/admin/operators", { query: { status: "active", limit: 100 } });
  const operators = opsQ.data?.items ?? [];

  const [operatorId, setOperatorId] = useState("");
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonErr, setReasonErr] = useState("");

  async function run(fn: () => Promise<unknown>, okMsg: string) {
    setBusy(true);
    try {
      await fn();
      toast.success(okMsg);
      await refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action failed");
    } finally {
      setBusy(false);
    }
  }

  const approve = () => {
    if (!operatorId) return toast.error("Select an active operator first.");
    return run(
      () => api(`/admin/requests/${id}/approve`, { method: "PATCH", body: { operatorId } }),
      "Request approved and operator assigned",
    );
  };

  const reassign = () => {
    if (!operatorId) return toast.error("Select an operator to reassign.");
    return run(
      () => api(`/admin/requests/${id}/reassign`, { method: "PATCH", body: { operatorId } }),
      "Operator reassigned",
    );
  };

  const reject = () => {
    const parsed = rejectSchema.safeParse({ reason });
    if (!parsed.success) {
      setReasonErr(parsed.error.issues[0].message);
      return;
    }
    setReasonErr("");
    return run(
      () => api(`/admin/requests/${id}/reject`, { method: "PATCH", body: { reason: parsed.data.reason } }),
      "Request rejected",
    );
  };

  const cancel = () =>
    run(() => api(`/admin/requests/${id}/cancel`, { method: "PATCH" }), "Request cancelled");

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

  const beforeCollection = ["REQUESTED", "APPROVED", "SCHEDULED"].includes(r.status);
  const canApprove = r.status === "REQUESTED";
  const canReassign = r.status === "APPROVED" || r.status === "SCHEDULED";
  const totalActual = r.items.reduce((s, i) => s + (i.actualWeight ?? 0), 0);
  const showRecycling = r.items.some((i) => i.processingStatus === "PROCESSED");

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-3 -ml-2">
        <Link href="/admin/requests">
          <ArrowLeft /> Back to requests
        </Link>
      </Button>

      <div className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">{r.requestNumber}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <StatusBadge status={r.status} />
          <PaymentBadge status={r.paymentStatus} />
          <span className="text-sm text-muted-foreground">Created {fmtDateTime(r.createdAt)}</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Actions */}
          {(canApprove || canReassign) && (
            <Card className="border-primary/30 bg-secondary/40">
              <CardHeader>
                <CardTitle>{canApprove ? "Approve & assign operator" : "Reassign operator"}</CardTitle>
                <CardDescription>
                  {canApprove
                    ? "Choose an active operator. The customer and operator are notified."
                    : `Currently assigned to ${r.operator?.name ?? "—"}. You can reassign before collection starts.`}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Select value={operatorId} onValueChange={setOperatorId}>
                  <SelectTrigger>
                    <SelectValue placeholder={opsQ.loading ? "Loading operators…" : "Select an operator"} />
                  </SelectTrigger>
                  <SelectContent>
                    {operators.map((o) => (
                      <SelectItem key={o._id} value={o._id}>
                        {o.name} {o.stats ? `· ${o.stats.assigned} assigned` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex flex-wrap gap-2">
                  {canApprove ? (
                    <Button onClick={approve} disabled={busy}>
                      {busy ? <Loader2 className="animate-spin" /> : <CheckCircle2 />} Approve &amp; assign
                    </Button>
                  ) : (
                    <Button onClick={reassign} disabled={busy}>
                      {busy ? <Loader2 className="animate-spin" /> : <UserCog />} Reassign
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {beforeCollection && (
            <Card>
              <CardHeader>
                <CardTitle>Reject or cancel</CardTitle>
                <CardDescription>Only possible before collection starts.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {canApprove && (
                  <Field label="Rejection reason" htmlFor="reason" error={reasonErr} required>
                    <Textarea
                      id="reason"
                      rows={3}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Tell the customer why this request can't be accepted"
                      aria-invalid={!!reasonErr}
                    />
                  </Field>
                )}
                <div className="flex flex-wrap gap-2">
                  {canApprove && (
                    <ConfirmDialog
                      trigger={
                        <Button variant="destructive" disabled={busy}>
                          <XCircle /> Reject request
                        </Button>
                      }
                      title="Reject this request?"
                      description="The customer will be notified with your reason. This cannot be undone."
                      confirmLabel="Reject"
                      onConfirm={reject}
                    />
                  )}
                  <ConfirmDialog
                    trigger={
                      <Button variant="outline" disabled={busy}>
                        Cancel request
                      </Button>
                    }
                    title="Cancel this request?"
                    description="The request will be marked as cancelled."
                    confirmLabel="Cancel request"
                    onConfirm={cancel}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="gap-0 overflow-hidden py-0">
            <CardHeader className="border-b py-4">
              <CardTitle>Waste categories</CardTitle>
            </CardHeader>
            <RequestItemsTable items={r.items} showRecycling={showRecycling || r.status === "PAID"} />
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pickup details</CardTitle>
            </CardHeader>
            <CardContent className="divide-y">
              <Row label="Pickup address">{r.pickupAddress}</Row>
              <Row label="Area">{r.areaName}</Row>
              <Row label="Preferred pickup">
                {fmtDate(r.preferredDate)} · {r.preferredTimeSlot}
              </Row>
              <Row label="Scheduled pickup">
                {r.scheduledDate ? `${fmtDate(r.scheduledDate)} · ${r.scheduledTimeSlot}` : "Not scheduled"}
              </Row>
              <Row label="Instructions">{r.instructions || "—"}</Row>
              <Row label="Collection notes">{r.collectionNotes || "—"}</Row>
            </CardContent>
            {r.collectionProof && (
              <CardContent>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.collectionProof} alt="Collection proof" className="aspect-video w-full max-w-sm rounded-xl border object-cover" />
              </CardContent>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-semibold">{r.customer?.name}</p>
              {r.customer?.email && <p className="break-all text-muted-foreground">{r.customer.email}</p>}
              {r.customer?.phone && (
                <a href={`tel:${r.customer.phone}`} className="flex items-center gap-1.5 text-primary hover:underline">
                  <Phone className="size-3.5" /> {r.customer.phone}
                </a>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Operator</CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              {r.operator ? (
                <>
                  <p className="font-semibold">{r.operator.name}</p>
                  {r.operator.phone && <p className="text-muted-foreground">{r.operator.phone}</p>}
                </>
              ) : (
                <p className="text-muted-foreground">Not assigned yet.</p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Fees</CardTitle>
            </CardHeader>
            <CardContent className="divide-y">
              <Row label="Estimated fee">{money(r.estimatedFee)}</Row>
              <Row label="Actual weight">{totalActual > 0 ? kg(totalActual) : "—"}</Row>
              <Row label="Final fee">{r.finalFee !== undefined ? money(r.finalFee) : "—"}</Row>
              <Row label="Payment">
                <PaymentBadge status={r.paymentStatus} />
              </Row>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <StatusTimeline request={r} />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
