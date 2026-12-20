"use client";

import { useState } from "react";
import { Eye, Receipt } from "lucide-react";

import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { PaymentBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useQuery } from "@/hooks/use-query";
import { fmtDateTime, money } from "@/lib/format";
import type { Paginated, Payment } from "@/types";

export default function PaymentsPage() {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Payment | null>(null);
  const { data, loading, error, refetch } = useQuery<Paginated<Payment>>("/payments/my", {
    query: { page, limit: 10 },
  });
  const items = data?.items ?? [];

  return (
    <>
      <PageHeader title="Payment history" description="All payments you have made for collection requests." />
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
            <EmptyState icon={Receipt} title="No payments yet" description="Payments appear here after you pay for a collection." />
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Request</TableHead>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((p) => (
                  <TableRow key={p._id}>
                    <TableCell className="font-semibold">{p.requestNumber}</TableCell>
                    <TableCell className="max-w-40 truncate font-mono text-xs">{p.transactionId}</TableCell>
                    <TableCell className="font-semibold">{money(p.amount)}</TableCell>
                    <TableCell className="capitalize">{p.method || "—"}</TableCell>
                    <TableCell>{fmtDateTime(p.paidAt ?? p.createdAt)}</TableCell>
                    <TableCell>
                      <PaymentBadge status={p.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => setSelected(p)}>
                        <Eye /> View
                      </Button>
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

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Payment details</DialogTitle>
            <DialogDescription>{selected?.requestNumber}</DialogDescription>
          </DialogHeader>
          {selected && (
            <dl className="divide-y text-sm">
              {[
                ["Transaction ID", <span key="t" className="break-all font-mono text-xs">{selected.transactionId}</span>],
                ["Amount", money(selected.amount)],
                ["Currency", selected.currency ?? "BDT"],
                ["Payment method", <span key="m" className="capitalize">{selected.method || "—"}</span>],
                ["Status", <PaymentBadge key="s" status={selected.status} />],
                ["Initiated", fmtDateTime(selected.createdAt)],
                ["Paid at", fmtDateTime(selected.paidAt)],
              ].map(([k, v], i) => (
                <div key={i} className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
