"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";

import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDebounced, useQuery } from "@/hooks/use-query";
import { REQUEST_STATUSES, STATUS_LABEL } from "@/lib/constants";
import { fmtDate, kg } from "@/lib/format";
import type { CollectionRequest, Paginated } from "@/types";

const operatorStatuses = REQUEST_STATUSES.filter((s) => !["REQUESTED", "REJECTED"].includes(s));

export default function OperatorRequestsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("pickup-asc");
  const [page, setPage] = useState(1);
  const debounced = useDebounced(search);

  const { data, loading, error, refetch } = useQuery<Paginated<CollectionRequest>>("/operator/requests", {
    query: { search: debounced, status, sort, page, limit: 10 },
  });
  const items = data?.items ?? [];

  return (
    <>
      <PageHeader title="My assigned requests" description="Only requests assigned to you are shown." />
      <Card className="gap-0 overflow-hidden py-0">
        <div className="grid gap-3 border-b p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search by request no. or customer…"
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
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {operatorStatuses.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_LABEL[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger>
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pickup-asc">Pickup date: soonest</SelectItem>
              <SelectItem value="pickup-desc">Pickup date: latest</SelectItem>
              <SelectItem value="newest">Newest assigned</SelectItem>
              <SelectItem value="weight-desc">Weight: high to low</SelectItem>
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
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No assigned requests" description="Requests assigned to you will show up here." />
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Request</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Pickup address</TableHead>
                  <TableHead>Preferred date</TableHead>
                  <TableHead>Categories</TableHead>
                  <TableHead>Est. weight</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((r) => (
                  <TableRow key={r._id}>
                    <TableCell className="font-semibold">{r.requestNumber}</TableCell>
                    <TableCell>{r.customer?.name}</TableCell>
                    <TableCell className="max-w-48 truncate">{r.pickupAddress}</TableCell>
                    <TableCell>
                      {fmtDate(r.preferredDate)}
                      <p className="text-xs text-muted-foreground">{r.preferredTimeSlot}</p>
                    </TableCell>
                    <TableCell className="max-w-40 truncate">
                      {r.items.map((i) => i.categoryName).join(", ")}
                    </TableCell>
                    <TableCell>{kg(r.items.reduce((s, i) => s + i.estimatedWeight, 0))}</TableCell>
                    <TableCell>
                      <StatusBadge status={r.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild size="sm">
                        <Link href={`/operator/requests/${r._id}`}>Manage</Link>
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
    </>
  );
}
