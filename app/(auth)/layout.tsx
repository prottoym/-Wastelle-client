import { Leaf, Recycle, Truck } from "lucide-react";

import { Logo } from "@/components/shared/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-sidebar p-12 text-sidebar-foreground lg:flex">
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-accent/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 size-96 rounded-full bg-primary/40 blur-3xl" />
        <Logo light className="relative" />
        <div className="relative space-y-8">
          <h2 className="font-display text-4xl font-bold leading-tight text-white">
            Turn your waste into
            <span className="text-accent"> something useful.</span>
          </h2>
          <ul className="space-y-5 text-sidebar-foreground/85">
            {[
              { Icon: Truck, t: "Doorstep pickup", d: "Schedule a collection in a few clicks." },
              { Icon: Recycle, t: "Transparent recycling", d: "See how much of your waste was recycled." },
              { Icon: Leaf, t: "Cleaner community", d: "Less landfill, healthier neighbourhoods." },
            ].map(({ Icon, t, d }) => (
              <li key={t} className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-sidebar-accent text-accent">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="font-semibold text-white">{t}</p>
                  <p className="text-sm text-sidebar-foreground/70">{d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-sidebar-foreground/50">
          © {new Date().getFullYear()} Wastelle. All rights reserved.
        </p>
      </div>
      <div className="flex items-center justify-center bg-background px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <Logo className="mb-8 lg:hidden" />
          {children}
        </div>
      </div>
    </div>
  );
}
