import Link from "next/link";
import { ArrowRight, Recycle } from "lucide-react";

import { Card } from "@/components/ui/card";
import { money } from "@/lib/format";
import type { WasteCategory } from "@/types";

export function CategoryCard({ category }: { category: WasteCategory }) {
  return (
    <Card className="group h-full gap-0 overflow-hidden p-0 transition-all hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        {category.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={category.image}
            alt={category.name}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <Recycle className="size-10" />
          </div>
        )}
        {category.pricePerKg > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-background/95 px-3 py-1 text-xs font-bold text-primary shadow">
            {money(category.pricePerKg)}/kg
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl font-bold">{category.name}</h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
          {category.description}
        </p>
        <Link
          href={`/waste-categories?category=${category._id}`}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
        >
          Learn More
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </Card>
  );
}

export function CategoryCardSkeleton() {
  return (
    <Card className="gap-0 overflow-hidden p-0">
      <div className="aspect-[4/3] w-full animate-pulse bg-muted" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-1/2 animate-pulse rounded bg-muted" />
        <div className="h-4 w-full animate-pulse rounded bg-muted" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
      </div>
    </Card>
  );
}
