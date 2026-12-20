"use client";

import {
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Recycle,
  Scale,
  Truck,
  Users,
  Wallet,
} from "lucide-react";

import { ChartCard, SimpleBar, SimpleLine, SimplePie } from "@/components/shared/charts";
import { ErrorState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { useQuery } from "@/hooks/use-query";
import { STATUS_LABEL } from "@/lib/constants";
import { kg, money } from "@/lib/format";
import type { AdminStats } from "@/types";

export default function AdminOverviewPage() {
  const { data, loading, error, refetch } = useQuery<AdminStats>("/admin/stats");

  return (
    <>
      <PageHeader title="Admin dashboard" description="Platform-wide activity, calculated from live records." />
      {error ? (
        <ErrorState message={error.message} onRetry={refetch} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard loading={loading} label="Total customers" value={data?.totalCustomers ?? 0} icon={Users} />
            <StatCard loading={loading} label="Total operators" value={data?.totalOperators ?? 0} icon={Truck} tone="sky" />
            <StatCard loading={loading} label="Total requests" value={data?.totalRequests ?? 0} icon={ClipboardList} tone="lime" />
            <StatCard loading={loading} label="Pending requests" value={data?.pendingRequests ?? 0} icon={Clock} tone="amber" />
            <StatCard loading={loading} label="Scheduled pickups" value={data?.scheduledPickups ?? 0} icon={CalendarClock} tone="sky" />
            <StatCard loading={loading} label="Completed requests" value={data?.completedRequests ?? 0} icon={CheckCircle2} tone="lime" />
            <StatCard loading={loading} label="Total waste collected" value={kg(data?.totalWasteKg)} icon={Scale} />
            <StatCard loading={loading} label="Total recycled waste" value={kg(data?.totalRecycledKg)} icon={Recycle} tone="lime" />
            <StatCard loading={loading} label="Total revenue" value={money(data?.totalRevenue)} icon={Wallet} tone="rose" />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <ChartCard title="Monthly collection requests" loading={loading} empty={!data?.monthlyRequests?.length}>
              <SimpleBar data={data?.monthlyRequests ?? []} xKey="month" yKey="count" />
            </ChartCard>
            <ChartCard title="Monthly revenue" loading={loading} empty={!data?.monthlyRevenue?.length}>
              <SimpleLine data={data?.monthlyRevenue ?? []} xKey="month" yKey="revenue" unit="৳" />
            </ChartCard>
            <ChartCard title="Waste category distribution (kg)" loading={loading} empty={!data?.categoryDistribution?.length}>
              <SimplePie data={data?.categoryDistribution ?? []} nameKey="name" valueKey="weight" unit=" kg" />
            </ChartCard>
            <ChartCard
              title="Recycled vs non-recycled waste (kg)"
              loading={loading}
              empty={!data?.recycledVsNon?.some((x) => x.value > 0)}
            >
              <SimplePie data={data?.recycledVsNon ?? []} nameKey="name" valueKey="value" unit=" kg" />
            </ChartCard>
            <ChartCard
              title="Request status distribution"
              loading={loading}
              empty={!data?.statusDistribution?.some((x) => x.count > 0)}
            >
              <SimpleBar
                data={(data?.statusDistribution ?? [])
                  .filter((s) => s.count > 0)
                  .map((s) => ({ name: STATUS_LABEL[s.status], count: s.count }))}
                xKey="name"
                yKey="count"
              />
            </ChartCard>
            <ChartCard title="Area-wise collections" loading={loading} empty={!data?.areaStats?.length}>
              <SimpleBar data={data?.areaStats ?? []} xKey="area" yKey="count" color="#3b9cc4" />
            </ChartCard>
            <ChartCard title="Recycling center performance (kg recycled)" loading={loading} empty={!data?.centerPerformance?.length}>
              <SimpleBar data={data?.centerPerformance ?? []} xKey="center" yKey="recycledKg" color="#9bd44b" unit=" kg" />
            </ChartCard>
          </div>
        </>
      )}
    </>
  );
}
