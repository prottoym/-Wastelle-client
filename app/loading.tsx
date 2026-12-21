import { Recycle } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <div className="flex size-14 animate-spin items-center justify-center rounded-2xl bg-accent text-accent-foreground [animation-duration:1.6s]">
        <Recycle className="size-7" />
      </div>
      <p className="text-sm text-muted-foreground">Loading Wastelle…</p>
    </div>
  );
}
