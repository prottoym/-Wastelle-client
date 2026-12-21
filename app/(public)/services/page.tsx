"use client";

import Link from "next/link";
import { ArrowRight, Building2, Home, Recycle, Scale, Sparkles, Truck } from "lucide-react";

import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { RequestPickupButton } from "@/components/shared/request-pickup-button";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@/hooks/use-query";
import { money } from "@/lib/format";
import type { WasteCategory } from "@/types";

const services = [
  {
    Icon: Home,
    title: "Household collection",
    text: "Regular and one-off pickups from your doorstep for everyday household waste, old paper, plastics and metals.",
  },
  {
    Icon: Building2,
    title: "Business collection",
    text: "Shops, offices and small businesses can request pickups for larger volumes and keep a record of every collection.",
  },
  {
    Icon: Scale,
    title: "Weighed on site",
    text: "Our operator records the actual weight for each category, so you only pay for what was really collected.",
  },
  {
    Icon: Recycle,
    title: "Sorting & recycling",
    text: "Collected waste is sorted into recyclable and non-recyclable quantities and sent to recycling centres.",
  },
  {
    Icon: Truck,
    title: "Scheduled pickup",
    text: "Pick a preferred date and time slot. The operator confirms the final schedule and you are notified.",
  },
  {
    Icon: Sparkles,
    title: "Recycling reports",
    text: "After processing you can view how much of your waste was recycled directly on your request page.",
  },
];

export default function ServicesPage() {
  const { data, loading, error, refetch } = useQuery<WasteCategory[]>("/categories", {
    auth: false,
    query: { active: true },
  });
  const categories = (Array.isArray(data) ? data : []).filter((c) => c.isActive !== false);

  return (
    <>
      <section className="bg-grain border-b">
        <div className="container-page py-14 md:py-20">
          <SectionHeading
            eyebrow="Our services"
            title="Waste management, handled end to end"
            description="From doorstep collection to recycling, here is what Wastelle does for you."
          />
          <div className="flex justify-center">
            <RequestPickupButton variant="default" />
          </div>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map(({ Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.05}>
                <Card className="h-full p-6 transition-shadow hover:shadow-md">
                  <span className="mb-1 flex size-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <Icon className="size-6" />
                  </span>
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{text}</p>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y bg-secondary/50">
        <div className="container-page">
          <SectionHeading
            eyebrow="Available collections"
            title="Waste we collect right now"
            description="These services come directly from the categories our admin team has activated."
          />
          {error ? (
            <ErrorState message="Couldn't load available collections." onRetry={refetch} />
          ) : loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-28" />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <EmptyState title="No collections available" description="Please check back soon." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((c) => (
                <Card key={c._id} className="flex-row items-center gap-4 p-4">
                  <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                    {c.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.image} alt={c.name} className="size-full object-cover" loading="lazy" />
                    ) : (
                      <div className="flex size-full items-center justify-center">
                        <Recycle className="size-6 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-bold">{c.name}</h3>
                    <p className="line-clamp-2 text-xs text-muted-foreground">{c.description}</p>
                    <p className="mt-1 text-sm font-bold text-primary">
                      {c.pricePerKg > 0 ? `${money(c.pricePerKg)}/kg` : "—"}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          )}
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <RequestPickupButton variant="default" label="Request Pickup" />
            <Link
              href="/waste-categories"
              className="inline-flex h-12 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-primary hover:underline"
            >
              See category details <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
