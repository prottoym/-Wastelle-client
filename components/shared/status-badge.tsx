import { Badge } from "@/components/ui/badge";
import { PAYMENT_TONE, STATUS_LABEL, STATUS_TONE } from "@/lib/constants";
import type { PaymentStatus, RequestStatus } from "@/types";

export function StatusBadge({ status }: { status: RequestStatus }) {
  return <Badge variant={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>;
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  return (
    <Badge variant={PAYMENT_TONE[status]}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </Badge>
  );
}
