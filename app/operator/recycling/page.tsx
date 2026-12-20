"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Loader2, Recycle } from "lucide-react";
import { toast } from "sonner";

import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { Field } from "@/components/shared/field";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useQuery } from "@/hooks/use-query";
import { api } from "@/lib/api";
import { fmtDate, kg } from "@/lib/format";
import type { CollectionRequest, Paginated, RecyclingCenter, RequestItem } from "@/types";

const NONE = "none";
const round = (n: number) => Math.round(n * 1000) / 1000;

interface Draft {
  recyclable: string;
  nonRecyclable: string;
  center: string;
  notes: string;
}

function CategoryForm({
  requestId,
  item,
  centers,
  onSaved,
}: {
  requestId: string;
  item: RequestItem;
  centers: RecyclingCenter[];
  onSaved: () => void;
}) {
  const processed = item.processingStatus === "PROCESSED";
  const actual = item.actualWeight ?? 0;
  const [d, setD] = useState<Draft>({
    recyclable: item.recyclableWeight?.toString() ?? "",
    nonRecyclable: item.nonRecyclableWeight?.toString() ?? "",
    center: item.recyclingCenter ?? NONE,
    notes: item.processingNotes ?? "",
  });
  const [err, setErr] = useState<string>("");
  const [saving, setSaving] = useState(false);

  const rec = parseFloat(d.recyclable);
  const non = parseFloat(d.nonRecyclable);
  const sum = (Number.isFinite(rec) ? rec : 0) + (Number.isFinite(non) ? non : 0);

  async function save() {
    if (!Number.isFinite(rec) || !Number.isFinite(non) || rec < 0 || non < 0) {
      return setErr("Enter both recyclable and non-recyclable weights (0 or more).");
    }
    if (round(rec + non) !== round(actual)) {
      return setErr(
        `Recyclable + non-recyclable must equal the collected weight (${kg(actual)}). Current total: ${kg(round(sum))}.`,
      );
    }
    setErr("");
    setSaving(true);
    try {
      await api(`/operator/requests/${requestId}/recycling`, {
        method: "PATCH",
        body: {
          category: item.category,
          recyclableWeight: rec,
          nonRecyclableWeight: non,
          recyclingCenter: d.center === NONE ? undefined : d.center,
          processingNotes: d.notes || undefined,
        },
      });
      toast.success(`${item.categoryName} recorded`);
      onSaved();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save recycling record");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-bold">{item.categoryName}</h3>
          <p className="text-sm text-muted-foreground">Collected: {kg(actual)}</p>
        </div>
        <Badge variant={processed ? "success" : "neutral"}>{processed ? "Processed" : "Pending"}</Badge>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Recyclable (kg)" htmlFor={`rec-${item.category}`} required>
          <Input
            id={`rec-${item.category}`}
            type="number"
            min="0"
            step="0.01"
            value={d.recyclable}
            onChange={(e) => setD({ ...d, recyclable: e.target.value })}
          />
        </Field>
        <Field label="Non-recyclable (kg)" htmlFor={`non-${item.category}`} required>
          <Input
            id={`non-${item.category}`}
            type="number"
            min="0"
            step="0.01"
            value={d.nonRecyclable}
            onChange={(e) => setD({ ...d, nonRecyclable: e.target.value })}
          />
        </Field>
        <Field label="Recycling center (optional)">
          <Select value={d.center} onValueChange={(v) => setD({ ...d, center: v })}>
            <SelectTrigger>
              <SelectValue placeholder="Select center" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>Not applicable</SelectItem>
              {centers.map((c) => (
                <SelectItem key={c._id} value={c._id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>
      <Field label="Processing notes (optional)" htmlFor={`pn-${item.category}`} className="mt-4">
        <Textarea
          id={`pn-${item.category}`}
          rows={2}
          maxLength={500}
          value={d.notes}
          onChange={(e) => setD({ ...d, notes: e.target.value })}
        />
      </Field>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p
          className={
            round(sum) === round(actual) ? "text-sm font-medium text-emerald-700" : "text-sm text-muted-foreground"
          }
        >
          Total {kg(round(sum))} of {kg(actual)}
        </p>
        <Button onClick={save} disabled={saving}>
          {saving && <Loader2 className="animate-spin" />} {processed ? "Update record" : "Save record"}
        </Button>
      </div>
      {err && <p className="mt-3 text-sm font-medium text-destructive">{err}</p>}
    </div>
  );
}

function ProcessPanel({ id }: { id: string }) {
  const router = useRouter();
  const { data: r, loading, error, refetch } = useQuery<CollectionRequest>(`/operator/requests/${id}`);
  const centersQ = useQuery<RecyclingCenter[]>("/recycling-centers", { query: { active: true } });
  const [completing, setCompleting] = useState(false);
  const centers = Array.isArray(centersQ.data) ? centersQ.data.filter((c) => c.isActive !== false) : [];

  async function complete() {
    setCompleting(true);
    try {
      await api(`/operator/requests/${id}/complete`, { method: "PATCH" });
      toast.success("Request marked as completed. The customer has been notified.");
      await refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not complete request");
    } finally {
      setCompleting(false);
    }
  }

  if (loading) return <Skeleton className="h-96 w-full" />;
  if (error || !r) return <ErrorState message={error?.message ?? "Request not found"} onRetry={refetch} />;

  const allProcessed = r.items.every((i) => i.processingStatus === "PROCESSED");
  const canEdit = r.status === "PAID";

  return (
    <>
      <Button variant="ghost" size="sm" className="mb-3 -ml-2" onClick={() => router.push("/operator/recycling")}>
        <ArrowLeft /> Back to list
      </Button>
      <PageHeader
        title={`Recycling · ${r.requestNumber}`}
        description={`${r.customer?.name} · collected ${fmtDate(r.collectedAt)}`}
        actions={<StatusBadge status={r.status} />}
      />

      {r.status !== "PAID" && r.status !== "COMPLETED" ? (
        <EmptyState
          title="Not ready for recycling"
          description="Recycling can be recorded only after the customer's payment has been verified."
          action={
            <Button asChild variant="outline">
              <Link href={`/operator/requests/${r._id}`}>Open request</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-5">
          {canEdit ? (
            r.items.map((i) => (
              <CategoryForm key={i.category} requestId={r._id} item={i} centers={centers} onSaved={refetch} />
            ))
          ) : (
            <Card className="gap-0 overflow-hidden py-0">
              <CardHeader className="border-b py-4">
                <CardTitle>Recycling record (completed)</CardTitle>
              </CardHeader>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead>Collected</TableHead>
                    <TableHead>Recyclable</TableHead>
                    <TableHead>Non-recyclable</TableHead>
                    <TableHead>Center</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {r.items.map((i) => (
                    <TableRow key={i.category}>
                      <TableCell className="font-semibold">{i.categoryName}</TableCell>
                      <TableCell>{kg(i.actualWeight)}</TableCell>
                      <TableCell>{kg(i.recyclableWeight)}</TableCell>
                      <TableCell>{kg(i.nonRecyclableWeight)}</TableCell>
                      <TableCell>{i.recyclingCenterName ?? "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}

          {canEdit && (
            <Card>
              <CardHeader>
                <CardTitle>Finish request</CardTitle>
                <CardDescription>
                  {allProcessed
                    ? "All categories are processed. You can mark this request as completed."
                    : "Process every category above to enable completion."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={complete} disabled={!allProcessed || completing}>
                  {completing ? <Loader2 className="animate-spin" /> : <CheckCircle2 />} Mark as completed
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </>
  );
}

function RecyclingList() {
  const router = useRouter();
  const [status, setStatus] = useState("PAID");
  const [page, setPage] = useState(1);
  const { data, loading, error, refetch } = useQuery<Paginated<CollectionRequest>>("/operator/requests", {
    query: { status, page, limit: 10, sort: "newest" },
  });
  const items = data?.items ?? [];

  return (
    <>
      <PageHeader
        title="Sorting & recycling"
        description="After payment is verified, record how each category of waste was processed."
        actions={
          <Select
            value={status}
            onValueChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PAID">Ready for recycling</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
            </SelectContent>
          </Select>
        }
      />
      <Card className="gap-0 overflow-hidden py-0">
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
            <EmptyState
              icon={Recycle}
              title={status === "PAID" ? "Nothing waiting" : "No completed requests yet"}
              description={status === "PAID" ? "Paid requests will appear here for processing." : undefined}
            />
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Request</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Collected</TableHead>
                  <TableHead>Categories</TableHead>
                  <TableHead>Processed</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((r) => {
                  const done = r.items.filter((i) => i.processingStatus === "PROCESSED").length;
                  return (
                    <TableRow key={r._id}>
                      <TableCell className="font-semibold">{r.requestNumber}</TableCell>
                      <TableCell>{r.customer?.name}</TableCell>
                      <TableCell>{kg(r.items.reduce((s, i) => s + (i.actualWeight ?? 0), 0))}</TableCell>
                      <TableCell className="max-w-48 truncate">
                        {r.items.map((i) => i.categoryName).join(", ")}
                      </TableCell>
                      <TableCell>
                        <Badge variant={done === r.items.length ? "success" : "warning"}>
                          {done}/{r.items.length}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" onClick={() => router.push(`/operator/recycling?request=${r._id}`)}>
                          {status === "PAID" ? "Process" : "View"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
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
    </>
  );
}

function RecyclingPage() {
  const params = useSearchParams();
  const requestId = params.get("request");
  return requestId ? <ProcessPanel id={requestId} /> : <RecyclingList />;
}

export default function OperatorRecyclingPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <RecyclingPage />
    </Suspense>
  );
}
