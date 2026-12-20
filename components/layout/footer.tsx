"use client";

import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

import { Logo } from "@/components/shared/logo";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedinIcon,
  XIcon,
} from "@/components/shared/social-icons";
import { useQuery } from "@/hooks/use-query";
import { BRAND } from "@/lib/constants";
import type { WasteCategory } from "@/types";

const quick = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Categories" },
  { href: "/login", label: "Login" },
  { href: "/register", label: "Register" },
];

const socials = [
  { href: "https://facebook.com", label: "Facebook", Icon: FacebookIcon },
  { href: "https://x.com", label: "X", Icon: XIcon },
  { href: "https://instagram.com", label: "Instagram", Icon: InstagramIcon },
  { href: "https://linkedin.com", label: "LinkedIn", Icon: LinkedinIcon },
];

export function Footer() {
  const { data } = useQuery<WasteCategory[]>("/categories", {
    auth: false,
    query: { active: true },
  });
  const categories = (Array.isArray(data) ? data : []).slice(0, 6);

  return (
    <footer className="bg-sidebar text-sidebar-foreground">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo light />
          <p className="max-w-xs text-sm leading-relaxed text-sidebar-foreground/70">
            {BRAND.name} makes doorstep waste collection effortless — request a pickup, pay online and see
            exactly how your waste is recycled.
          </p>
          <div className="flex gap-2">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex size-9 items-center justify-center rounded-full bg-sidebar-accent transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 font-sans text-sm font-bold uppercase tracking-wider text-accent">
            Quick links
          </h3>
          <ul className="space-y-2.5 text-sm text-sidebar-foreground/75">
            {quick.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-accent">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-sans text-sm font-bold uppercase tracking-wider text-accent">
            Waste categories
          </h3>
          <ul className="space-y-2.5 text-sm text-sidebar-foreground/75">
            {categories.length === 0 && (
              <li>
                <Link href="/waste-categories" className="hover:text-accent">
                  View all categories
                </Link>
              </li>
            )}
            {categories.map((c) => (
              <li key={c._id}>
                <Link href={`/waste-categories?category=${c._id}`} className="hover:text-accent">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-sans text-sm font-bold uppercase tracking-wider text-accent">
            Contact us
          </h3>
          <ul className="space-y-3 text-sm text-sidebar-foreground/75">
            <li className="flex gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-accent" />
              <a href={`mailto:${BRAND.email}`} className="break-all hover:text-accent">
                {BRAND.email}
              </a>
            </li>
            <li className="flex gap-2.5">
              <Phone className="mt-0.5 size-4 shrink-0 text-accent" />
              <a href={`tel:${BRAND.phone.replace(/\s/g, "")}`} className="hover:text-accent">
                {BRAND.phone}
              </a>
            </li>
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
              <span>{BRAND.address}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-sidebar-border">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-xs text-sidebar-foreground/60 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>
          <div className="flex gap-5">
            <Link href="/privacy-policy" className="hover:text-accent">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-accent">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
