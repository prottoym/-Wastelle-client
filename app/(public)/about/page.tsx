import type { Metadata } from "next";
import { Eye, HeartHandshake, Leaf, Target } from "lucide-react";

import { RequestPickupButton } from "@/components/shared/request-pickup-button";
import { SectionHeading } from "@/components/shared/section-heading";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "About Us" };

const values = [
  { Icon: Target, title: "Our mission", text: "Make responsible waste disposal the easiest option for every household and business." },
  { Icon: Eye, title: "Our vision", text: "Cleaner neighbourhoods where most waste is sorted, recovered and recycled instead of dumped." },
  { Icon: HeartHandshake, title: "Our promise", text: "Honest weights, transparent prices and a clear record of what happened to your waste." },
  { Icon: Leaf, title: "Our impact", text: "Every kilogram we recycle is one less kilogram polluting land, drains and water." },
];

const roles = [
  { t: "Customers", d: "Request pickups, follow progress, pay securely and view recycling results." },
  { t: "Operators", d: "Confirm schedules, collect and weigh waste, then record sorting and recycling." },
  { t: "Admins", d: "Manage categories, prices, service areas and operators, and approve requests." },
];

export default function AboutPage() {
  return (
    <>
      <section className="bg-grain border-b">
        <div className="container-page py-14 md:py-20">
          <SectionHeading
            eyebrow="About us"
            title="A smarter way to deal with waste"
            description="Wastelle connects households and businesses with a waste management team through one simple platform — from the first request to the final recycling record."
          />
        </div>
      </section>

      <section className="section-y">
        <div className="container-page">
          <div className="grid gap-6 sm:grid-cols-2">
            {values.map(({ Icon, title, text }) => (
              <Card key={title} className="flex-row gap-4 p-6">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Icon className="size-6" />
                </span>
                <div>
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="section-y bg-secondary/50">
        <div className="container-page">
          <SectionHeading eyebrow="Who uses Wastelle" title="Three roles, one workflow" />
          <div className="grid gap-6 md:grid-cols-3">
            {roles.map((r, i) => (
              <Card key={r.t} className="p-6">
                <span className="font-display text-4xl font-bold text-accent-foreground/40">0{i + 1}</span>
                <h3 className="text-xl font-bold">{r.t}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{r.d}</p>
              </Card>
            ))}
          </div>
          <div className="mt-10 flex justify-center">
            <RequestPickupButton variant="default" />
          </div>
        </div>
      </section>
    </>
  );
}
