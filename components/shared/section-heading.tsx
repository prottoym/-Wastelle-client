import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  light = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  light?: boolean;
}) {
  return (
    <div className={cn("mb-12 max-w-2xl", align === "center" && "mx-auto text-center")}>
      {eyebrow && (
        <p
          className={cn(
            "mb-3 inline-block rounded-full px-3 py-1 text-xs font-bold uppercase tracking-widest",
            light ? "bg-white/10 text-accent" : "bg-secondary text-primary",
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2 className={cn("text-3xl font-bold sm:text-4xl", light && "text-white")}>{title}</h2>
      {description && (
        <p className={cn("mt-4 text-base leading-relaxed sm:text-lg", light ? "text-white/75" : "text-muted-foreground")}>
          {description}
        </p>
      )}
    </div>
  );
}
