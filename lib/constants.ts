import type { PaymentStatus, RequestStatus } from "@/types";

export const BRAND = {
  name: "Wastelle",
  tagline: "Smart Waste Collection & Recycling",
  email: "hello@wastelle.example",
  phone: "+880 1700 000000",
  address: "Satkhira, Khulna Division, Bangladesh",
};

export const TIME_SLOTS = [
  "08:00 AM - 10:00 AM",
  "10:00 AM - 12:00 PM",
  "12:00 PM - 02:00 PM",
  "02:00 PM - 04:00 PM",
  "04:00 PM - 06:00 PM",
];

export const REQUEST_STATUSES: RequestStatus[] = [
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
];

export const PAYMENT_STATUSES: PaymentStatus[] = ["UNPAID", "PENDING", "PAID", "FAILED"];

export const STATUS_LABEL: Record<RequestStatus, string> = {
  REQUESTED: "Requested",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  SCHEDULED: "Scheduled",
  COLLECTED: "Collected",
  AWAITING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export type BadgeTone = "success" | "warning" | "danger" | "info" | "neutral" | "secondary";

export const STATUS_TONE: Record<RequestStatus, BadgeTone> = {
  REQUESTED: "warning",
  APPROVED: "info",
  REJECTED: "danger",
  SCHEDULED: "info",
  COLLECTED: "secondary",
  AWAITING_PAYMENT: "warning",
  PAID: "success",
  COMPLETED: "success",
  CANCELLED: "neutral",
};

export const PAYMENT_TONE: Record<PaymentStatus, BadgeTone> = {
  UNPAID: "neutral",
  PENDING: "warning",
  PAID: "success",
  FAILED: "danger",
};

/** Normal workflow, used for the status timeline. */
export const WORKFLOW: RequestStatus[] = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
];

export const CUSTOMER_CANCELLABLE: RequestStatus[] = ["REQUESTED", "APPROVED", "SCHEDULED"];

export const ROLE_HOME = {
  customer: "/dashboard",
  operator: "/operator/dashboard",
  admin: "/admin/dashboard",
} as const;

export const MAX_IMAGE_MB = 5;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
