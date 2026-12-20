import { format, isValid, parseISO } from "date-fns";

export function money(n: number | undefined | null) {
  return `৳${(n ?? 0).toLocaleString("en-BD", { maximumFractionDigits: 2 })}`;
}

export function kg(n: number | undefined | null) {
  return `${(n ?? 0).toLocaleString("en-US", { maximumFractionDigits: 2 })} kg`;
}

export function fmtDate(value?: string | null, pattern = "dd MMM yyyy") {
  if (!value) return "—";
  const d = parseISO(value);
  return isValid(d) ? format(d, pattern) : "—";
}

export function fmtDateTime(value?: string | null) {
  return fmtDate(value, "dd MMM yyyy, hh:mm a");
}

export function initials(name?: string | null) {
  if (!name) return "U";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}
