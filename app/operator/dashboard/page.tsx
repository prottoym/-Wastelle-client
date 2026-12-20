"use client";

import { CalendarClock, CheckCircle2, ClipboardList, PackageCheck, Scale, Sparkles } from "lucide-react";

import { ChartCard, SimpleBar, SimplePie } from "@/components/shared/charts";
import { ErrorState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Card } from "@/components/ui/card";
import { useQuery } from "@/hooks/use-query";
import { STATUS_LABEL } from "@/lib/constants";
import { kg } from "@/lib/format";
import type { OperatorStats } from "@/types";

export default function OperatorOverviewPage() {
  const { data, loading, error, refetch } = useQuery<OperatorStats>("/operator/stats");

  return (
    <>
      <PageHeader title="Operator dashboard" description="Your assigned collections at a glance." />
      {error ? (
        <ErrorState message={error.message} onRetry={refetch} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard loading={loading} label="Total assigned" value={data?.totalAssigned ?? 0} icon={ClipboardList} />
            <StatCard loading={loading} label="New assigned" value={data?.newAssigned ?? 0} icon={Sparkles} tone="amber" />
            <StatCard loading={loading} label="Scheduled pickups" value={data?.scheduled ?? 0} icon={CalendarClock} tone="sky" />
            <StatCard loading={loading} label="Collected" value={data?.collected ?? 0} icon={PackageCheck} tone="rose" />
            <StatCard loading={loading} label="Completed" value={data?.completed ?? 0} icon={CheckCircle2} tone="lime" />
            <StatCard loading={loading} label="Total collected weight" value={kg(data?.totalCollectedKg)} icon={Scale} />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <ChartCard
              title="Collection statistics"
              loading={loading}
              empty={!data || data.statusStats.every((s) => s.count === 0)}
            >
              <SimpleBar
                data={(data?.statusStats ?? [])
                  .filter((s) => s.count > 0)
                  .map((s) => ({ name: STATUS_LABEL[s.status], count: s.count }))}
                xKey="name"
                yKey="count"
              />
            </ChartCard>
            <ChartCard
              title="Waste category distribution (kg)"
              loading={loading}
              empty={!data || data.categoryDistribution.length === 0}
            >
              <SimplePie data={data?.categoryDistribution ?? []} nameKey="name" valueKey="weight" unit=" kg" />
            </ChartCard>
          </div>

          {!loading && data && (
            <Card className="mt-6 flex-row items-center justify-between p-5">
              <div>
                <p className="text-sm text-muted-foreground">Total collected waste weight</p>
                <p className="text-3xl font-bold text-primary">{kg(data.totalCollectedKg)}</p>
              </div>
              <Scale className="size-10 text-primary/30" />
            </Card>
          )}
        </>
      )}
    </>
  );
}
