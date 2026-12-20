"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Recycle, Search } from "lucide-react";

import { CategoryCard, CategoryCardSkeleton } from "@/components/shared/category-card";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { RequestPickupButton } from "@/components/shared/request-pickup-button";
import { SectionHeading } from "@/components/shared/section-heading";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useQuery } from "@/hooks/use-query";
import { money } from "@/lib/format";
import type { WasteCategory } from "@/types";

function CategoriesView() {
  const router = useRouter();
  const params = useSearchParams();
  const selectedId = params.get("category");
  const [search, setSearch] = useState("");
  const { data, loading, error, refetch } = useQuery<WasteCategory[]>("/categories", {
    auth: false,
    query: { active: true },
  });

  const all = (Array.isArray(data) ? data : []).filter((c) => c.isActive !== false);
  const list = all.filter((c) => c.name.toLowerCase().includes(search.trim().toLowerCase()));
  const selected = all.find((c) => c._id === selectedId) ?? null;

  const [openId, setOpenId] = useState<string | null>(null);
  useEffect(() => setOpenId(selectedId), [selectedId]);

  function close() {
    setOpenId(null);
    router.replace("/waste-categories", { scroll: false });
  }

  return (
    <>
      <section className="bg-grain border-b">
        <div className="container-page py-14 md:py-20">
          <SectionHeading
            eyebrow="Waste categories"
            title="What we collect and what it costs"
            description="Every category below is managed by our admin team. Prices are per kilogram and your final fee is based on the actual weight collected."
          />
          <div className="relative mx-auto max-w-md">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search categories…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-12 rounded-xl pl-10"
            />
          </div>
        </div>
      </section>

      <section className="section-y">
        <div className="container-page">
          {error ? (
            <ErrorState message="We couldn't load waste categories." onRetry={refetch} />
          ) : loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <CategoryCardSkeleton key={i} />
              ))}
            </div>
          ) : list.length === 0 ? (
            <EmptyState
              icon={Recycle}
              title="No categories found"
              description={search ? "Try a different search term." : "Active categories will appear here."}
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {list.map((c) => (
                <CategoryCard key={c._id} category={c} />
              ))}
            </div>
          )}
        </div>
      </section>

      <Dialog open={!!openId && !!selected} onOpenChange={(o) => !o && close()}>
        <DialogContent className="max-w-xl p-0">
          {selected && (
            <>
              <div className="aspect-video w-full overflow-hidden rounded-t-2xl bg-muted">
                {selected.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={selected.image} alt={selected.name} className="size-full object-cover" />
                )}
              </div>
              <div className="space-y-5 p-6 pt-2">
                <DialogHeader>
                  <DialogTitle className="text-2xl">{selected.name}</DialogTitle>
                  <DialogDescription className="text-base leading-relaxed">
                    {selected.description}
                  </DialogDescription>
                </DialogHeader>

                <div className="flex items-center justify-between rounded-xl bg-secondary px-4 py-3">
                  <span className="text-sm font-medium text-secondary-foreground">Collection price</span>
                  <span className="text-lg font-bold text-primary">
                    {selected.pricePerKg > 0 ? `${money(selected.pricePerKg)} / kg` : "Contact us"}
                  </span>
                </div>

                {selected.examples && selected.examples.length > 0 && (
                  <div>
                    <p className="mb-2 text-sm font-bold">Examples of accepted waste</p>
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {selected.examples.map((e) => (
                        <li key={e} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="size-4 shrink-0 text-primary" /> {e}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <RequestPickupButton variant="default" className="w-full" />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function WasteCategoriesPage() {
  return (
    <Suspense>
      <CategoriesView />
    </Suspense>
  );
}
