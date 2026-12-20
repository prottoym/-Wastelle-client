"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";

import { PaymentBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@/hooks/use-query";
import { money } from "@/lib/format";
import type { CollectionRequest } from "@/types";

/**
 * The gateway redirects here. We NEVER trust the `outcome` query param:
 * the real result is read from the backend, which verified it with the gateway.
 */
function ResultView() {
  const params = useSearchParams();
  const requestId = params.get("request");
  const { data: r, loading } = useQuery<CollectionRequest>(requestId ? `/requests/${requestId}` : null);

  const paid = r?.paymentStatus === "PAID";
  const failed = r?.paymentStatus === "FAILED";
  const pending = r?.paymentStatus === "PENDING";

  return (
    <Card className="mx-auto max-w-lg text-center">
      <CardContent className="py-10">
        {loading ? (
          <>
            <Loader2 className="mx-auto size-12 animate-spin text-primary" />
            <h1 className="mt-5 text-xl font-bold">Confirming your payment…</h1>
            <p className="mt-2 text-sm text-muted-foreground">Please don&apos;t close this page.</p>
          </>
        ) : paid ? (
          <>
            <CheckCircle2 className="mx-auto size-16 text-emerald-600" />
            <h1 className="mt-5 text-2xl font-bold">Payment successful</h1>
            <p className="mt-2 text-muted-foreground">
              We received {money(r?.finalFee)} for request <b>{r?.requestNumber}</b>. Thank you!
            </p>
          </>
        ) : pending ? (
          <>
            <Clock className="mx-auto size-16 text-amber-500" />
            <h1 className="mt-5 text-2xl font-bold">Payment is being verified</h1>
            <p className="mt-2 text-muted-foreground">
              This can take a moment. Check your request page shortly for the confirmed status.
            </p>
          </>
        ) : (
          <>
            <XCircle className="mx-auto size-16 text-destructive" />
            <h1 className="mt-5 text-2xl font-bold">
              {failed ? "Payment failed" : "Payment not completed"}
            </h1>
            <p className="mt-2 text-muted-foreground">
              Nothing was charged for this request, or the payment could not be verified. You can try again.
            </p>
          </>
        )}
        {r && !loading && (
          <div className="mt-4 flex justify-center">
            <PaymentBadge status={r.paymentStatus} />
          </div>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {requestId && (
            <Button asChild>
              <Link href={`/dashboard/requests/${requestId}`}>
                {paid || pending ? "View request" : "Try again"}
              </Link>
            </Button>
          )}
          <Button asChild variant="outline">
            <Link href="/dashboard/payments">Payment history</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense>
      <ResultView />
    </Suspense>
  );
}
