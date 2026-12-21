"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CalendarCheck,
  ChevronDown,
  CircleCheck,
  CircleX,
  ClipboardCheck,
  Leaf,
  LineChart,
  PackagePlus,
  Recycle,
  ShieldCheck,
  Truck,
  UserCheck,
  Wallet,
} from "lucide-react";
import { motion } from "framer-motion";

import { HeroArt } from "@/components/home/hero-art";
import { CategoryCard, CategoryCardSkeleton } from "@/components/shared/category-card";
import { EmptyState, ErrorState } from "@/components/shared/empty-state";
import { RequestPickupButton } from "@/components/shared/request-pickup-button";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useQuery } from "@/hooks/use-query";
import type { WasteCategory } from "@/types";

const why = [
  { Icon: CalendarCheck, title: "Pick your own time", text: "Choose the date and time slot that suits you. No waiting around all day." },
  { Icon: Wallet, title: "Fair, transparent pricing", text: "Pay per kilogram using the price shown for each category. The final fee is based on the real weight." },
  { Icon: LineChart, title: "Track every step", text: "Follow your request from approval to pickup, payment and recycling in one timeline." },
  { Icon: ShieldCheck, title: "Secure online payment", text: "Payments are verified on our server with the payment gateway before anything is marked as paid." },
  { Icon: Recycle, title: "Recycling you can see", text: "See how many kilograms of your waste were recycled and how much could not be." },
  { Icon: UserCheck, title: "Trained collectors", text: "Each pickup is handled by an assigned operator who records the weight with proof." },
];

const steps = [
  { Icon: PackagePlus, title: "Submit a request", text: "Pick waste categories, estimate the weight and choose a pickup time." },
  { Icon: ClipboardCheck, title: "Admin approves", text: "We review the request and assign a collection operator to your area." },
  { Icon: Truck, title: "Operator collects", text: "The operator confirms the schedule, picks up and weighs your waste." },
  { Icon: Banknote, title: "Pay the fee", text: "You see the final fee based on actual weight and pay securely online." },
  { Icon: Recycle, title: "Sorted & recycled", text: "Waste is sorted and sent for recycling. You can view the results." },
];

const dos = ["Rinse bottles, cans and jars", "Flatten cardboard and paper", "Keep recyclables dry and clean", "Separate different materials"];
const donts = ["Put food waste with dry recyclables", "Mix hazardous items with household waste", "Bag recyclables in sealed plastic bags", "Leave sharp glass loose and unwrapped"];

const faqs = [
  { q: "How do I request a waste pickup?", a: "Create a free account, open Request Pickup, choose your waste categories, enter estimated weights, pick an active service area, date and time slot, then submit." },
  { q: "How is the collection fee calculated?", a: "You see an estimate when you submit. After collection, the operator records the actual weight for each category and the final fee is calculated from that weight and the saved price per kg." },
  { q: "When do I pay?", a: "After the waste has been collected and weighed. Your request will show Awaiting payment and you can pay online from your dashboard." },
  { q: "Can I cancel a request?", a: "Yes, while it is Requested, Approved or Scheduled. Once collection has started it can no longer be cancelled directly." },
  { q: "What happens to my waste after pickup?", a: "Operators sort it into recyclable and non-recyclable quantities and record where it was processed. You can see the summary on your request page." },
];

export default function HomePage() {
  const { data, loading, error, refetch } = useQuery<WasteCategory[]>("/categories", {
    auth: false,
    query: { active: true },
  });
  const categories = (Array.isArray(data) ? data : []).filter((c) => c.isActive !== false).slice(0, 8);

  return (
    <>
      {/* 1. Hero */}
      <section className="bg-grain relative overflow-hidden">
        <div className="container-page grid items-center gap-10 py-14 md:py-20 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border bg-card px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-primary">
              <Leaf className="size-3.5" /> Smart waste collection
            </span>
            <h1 className="text-4xl font-bold leading-[1.1] sm:text-5xl lg:text-6xl">
              Waste goes out.
              <br />
              <span className="text-primary">Value comes back.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Book a doorstep pickup, get a fair price based on real weight, pay online, and see exactly how
              much of your waste was recycled.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <RequestPickupButton />
              <Button asChild size="lg" variant="outline">
                <Link href="/services">
                  Explore Services <ArrowRight />
                </Link>
              </Button>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium text-foreground/80">
              {["Doorstep pickup", "Pay by actual weight", "Recycling report"].map((t) => (
                <span key={t} className="flex items-center gap-2">
                  <BadgeCheck className="size-5 text-primary" /> {t}
                </span>
              ))}
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mx-auto w-full max-w-xl"
          >
            <HeroArt />
          </motion.div>
        </div>
      </section>

      {/* 2. Dynamic categories */}
      <section className="section-y">
        <div className="container-page">
          <SectionHeading
            eyebrow="What we collect"
            title="Waste categories we accept"
            description="Choose from the categories below when you request a pickup. Prices are set per kilogram."
          />
          {error ? (
            <ErrorState message="We couldn't load waste categories right now." onRetry={refetch} />
          ) : loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <CategoryCardSkeleton key={i} />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <EmptyState title="No categories yet" description="Active waste categories will appear here." />
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {categories.map((c, i) => (
                  <Reveal key={c._id} delay={i * 0.05}>
                    <CategoryCard category={c} />
                  </Reveal>
                ))}
              </div>
              <div className="mt-10 text-center">
                <Button asChild variant="outline" size="lg">
                  <Link href="/waste-categories">
                    View all categories <ArrowRight />
                  </Link>
                </Button>
              </div>
            </>
          )}
        </div>
      </section>

      {/* 3. Why choose us */}
      <section className="section-y bg-secondary/50">
        <div className="container-page">
          <SectionHeading
            eyebrow="Why choose Wastelle"
            title="Collection that is simple, fair and traceable"
            description="Everything from booking to recycling happens in one place."
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {why.map(({ Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.05}>
                <Card className="h-full p-6 transition-shadow hover:shadow-md">
                  <span className="mb-1 flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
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

      {/* 4. How it works */}
      <section className="section-y">
        <div className="container-page">
          <SectionHeading
            eyebrow="How it works"
            title="From your doorstep to the recycling plant"
            description="Five simple steps, and you can follow each one from your dashboard."
          />
          <div className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
            <div className="absolute left-[10%] right-[10%] top-9 hidden h-0.5 border-t-2 border-dashed border-primary/30 lg:block" />
            {steps.map(({ Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.08} className="relative text-center">
                <div className="relative mx-auto mb-4 flex size-[4.5rem] items-center justify-center rounded-full border-4 border-background bg-accent text-accent-foreground shadow-md">
                  <Icon className="size-8" />
                  <span className="absolute -right-1 -top-1 flex size-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {i + 1}
                  </span>
                </div>
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Recycling awareness */}
      <section className="section-y bg-sidebar text-sidebar-foreground">
        <div className="container-page">
          <SectionHeading
            light
            eyebrow="Recycling awareness"
            title="Small habits, big difference"
            description="Waste that is sorted properly can become new materials instead of ending up in a landfill or a drain."
          />
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { t: "Reduce", d: "The best waste is the waste never created. Carry a bag and bottle, repair before replacing, and buy only what you need.", c: "bg-accent text-accent-foreground" },
              { t: "Reuse", d: "Jars, boxes and bags have a second life. Donate clothes and furniture, and reuse containers before discarding.", c: "bg-sky-300 text-slate-900" },
              { t: "Recycle", d: "Clean, dry and separated materials are easier to recycle. Plastic, paper, glass and metal can all re-enter production.", c: "bg-amber-300 text-slate-900" },
            ].map((x, i) => (
              <Reveal key={x.t} delay={i * 0.08}>
                <div className="h-full rounded-2xl border border-sidebar-border bg-sidebar-accent p-7">
                  <span className={`mb-4 inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase tracking-widest ${x.c}`}>
                    {x.t}
                  </span>
                  <p className="leading-relaxed text-sidebar-foreground/85">{x.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6a. Sorting do's and don'ts */}
      <section className="section-y">
        <div className="container-page">
          <SectionHeading
            eyebrow="Sorting guide"
            title="Do's and don'ts before pickup"
            description="A few minutes of preparation makes recycling far more effective."
          />
          <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
            <Card className="gap-3 border-emerald-200 bg-emerald-50/60 p-6">
              <h3 className="flex items-center gap-2 text-lg font-bold text-emerald-800">
                <CircleCheck className="size-5" /> Do
              </h3>
              <ul className="space-y-2.5">
                {dos.map((d) => (
                  <li key={d} className="flex gap-2.5 text-sm text-emerald-900">
                    <CircleCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" /> {d}
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="gap-3 border-red-200 bg-red-50/60 p-6">
              <h3 className="flex items-center gap-2 text-lg font-bold text-red-800">
                <CircleX className="size-5" /> Don&apos;t
              </h3>
              <ul className="space-y-2.5">
                {donts.map((d) => (
                  <li key={d} className="flex gap-2.5 text-sm text-red-900">
                    <CircleX className="mt-0.5 size-4 shrink-0 text-red-500" /> {d}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {/* 6b. FAQ */}
      <section className="section-y bg-secondary/50">
        <div className="container-page">
          <SectionHeading eyebrow="FAQ" title="Questions people ask us" />
          <div className="mx-auto max-w-3xl space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="group rounded-xl border bg-card p-5 open:shadow-sm">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {f.q}
                  <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-y">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center text-primary-foreground sm:px-12">
            <div className="absolute -right-10 -top-10 size-56 rounded-full bg-accent/25 blur-2xl" />
            <div className="absolute -bottom-16 -left-10 size-56 rounded-full bg-white/10 blur-2xl" />
            <h2 className="relative text-3xl font-bold sm:text-4xl">Ready for a cleaner home and planet?</h2>
            <p className="relative mx-auto mt-4 max-w-xl text-primary-foreground/85">
              Create a free account and schedule your first pickup today.
            </p>
            <div className="relative mt-8 flex flex-wrap justify-center gap-3">
              <RequestPickupButton />
              <Button asChild size="lg" variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10">
                <Link href="/waste-categories">See prices</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
