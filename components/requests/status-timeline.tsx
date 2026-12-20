import { Check, CircleX } from "lucide-react";

import { STATUS_LABEL, WORKFLOW } from "@/lib/constants";
import { fmtDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { CollectionRequest } from "@/types";

export function StatusTimeline({ request }: { request: CollectionRequest }) {
  const at = (s: string) => request.timeline?.find((t) => t.status === s)?.at;

  if (request.status === "REJECTED" || request.status === "CANCELLED") {
    return (
      <div className="space-y-3">
        <ol className="space-y-4">
          {(request.timeline ?? []).map((t, i) => (
            <li key={i} className="flex gap-3">
              <span
                className={cn(
                  "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-white",
                  t.status === request.status ? "bg-destructive" : "bg-primary",
                )}
              >
                {t.status === request.status ? <CircleX className="size-4" /> : <Check className="size-4" />}
              </span>
              <div>
                <p className="text-sm font-semibold">{STATUS_LABEL[t.status]}</p>
                <p className="text-xs text-muted-foreground">{fmtDateTime(t.at)}</p>
                {t.note && <p className="mt-0.5 text-xs text-muted-foreground">{t.note}</p>}
              </div>
            </li>
          ))}
        </ol>
        {request.status === "REJECTED" && request.rejectionReason && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm">
            <p className="font-semibold text-destructive">Rejection reason</p>
            <p className="mt-0.5 text-muted-foreground">{request.rejectionReason}</p>
          </div>
        )}
      </div>
    );
  }

  const currentIdx = WORKFLOW.indexOf(request.status);
  return (
    <ol className="relative space-y-5">
      {WORKFLOW.map((s, i) => {
        const done = i < currentIdx || request.status === "COMPLETED";
        const current = i === currentIdx && request.status !== "COMPLETED";
        return (
          <li key={s} className="relative flex gap-3">
            {i < WORKFLOW.length - 1 && (
              <span
                className={cn(
                  "absolute left-3 top-6 -bottom-5 w-0.5 -translate-x-1/2",
                  done ? "bg-primary" : "bg-border",
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold",
                done && "border-primary bg-primary text-primary-foreground",
                current && "border-primary bg-accent text-accent-foreground ring-4 ring-accent/40",
                !done && !current && "border-border bg-card text-muted-foreground",
              )}
            >
              {done ? <Check className="size-3.5" /> : i + 1}
            </span>
            <div>
              <p className={cn("text-sm font-semibold", !done && !current && "text-muted-foreground")}>
                {STATUS_LABEL[s]}
              </p>
              {at(s) && <p className="text-xs text-muted-foreground">{fmtDateTime(at(s))}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
