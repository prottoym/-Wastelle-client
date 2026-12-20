export type Role = "customer" | "operator" | "admin";

export type RequestStatus =
  | "REQUESTED"
  | "APPROVED"
  | "REJECTED"
  | "SCHEDULED"
  | "COLLECTED"
  | "AWAITING_PAYMENT"
  | "PAID"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus = "UNPAID" | "PENDING" | "PAID" | "FAILED";
export type ProcessingStatus = "PENDING" | "PROCESSED";

export interface Paginated<T> {
  items: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export interface WasteCategory {
  _id: string;
  name: string;
  description: string;
  image: string;
  pricePerKg: number;
  examples?: string[];
  isActive: boolean;
  createdAt?: string;
}

export interface ServiceArea {
  _id: string;
  name: string;
  city: string;
  description: string;
  isActive: boolean;
}

export interface RecyclingCenter {
  _id: string;
  name: string;
  location?: string;
  isActive: boolean;
}

export interface RequestItem {
  category: string; // category id
  categoryName: string;
  unitPrice: number; // saved price per kg
  estimatedWeight: number;
  actualWeight?: number;
  description?: string;
  image?: string;
  recyclableWeight?: number;
  nonRecyclableWeight?: number;
  recyclingCenter?: string;
  recyclingCenterName?: string;
  processingNotes?: string;
  processingStatus: ProcessingStatus;
}

export interface PersonRef {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  image?: string;
}

export interface TimelineEntry {
  status: RequestStatus;
  at: string;
  note?: string;
}

export interface CollectionRequest {
  _id: string;
  requestNumber: string;
  customer: PersonRef;
  operator?: PersonRef | null;
  items: RequestItem[];
  pickupAddress: string;
  area: string;
  areaName: string;
  preferredDate: string;
  preferredTimeSlot: string;
  instructions?: string;
  scheduledDate?: string;
  scheduledTimeSlot?: string;
  collectedAt?: string;
  collectionNotes?: string;
  collectionProof?: string;
  estimatedFee: number;
  finalFee?: number;
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  rejectionReason?: string;
  timeline: TimelineEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  _id: string;
  requestId: string;
  requestNumber: string;
  transactionId: string;
  amount: number;
  method: string;
  status: PaymentStatus;
  paidAt?: string;
  createdAt: string;
  gatewayRef?: string;
  currency?: string;
}

export interface AppNotification {
  _id: string;
  title: string;
  message: string;
  type: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface Operator {
  _id: string;
  name: string;
  email: string;
  phone: string;
  image?: string;
  isActive: boolean;
  createdAt: string;
  stats?: { assigned: number; completed: number; collectedKg: number };
}

export interface CustomerStats {
  totalRequests: number;
  pendingRequests: number;
  scheduledPickups: number;
  completedCollections: number;
  totalWasteKg: number;
  totalPaid: number;
  statusOverview: { status: RequestStatus; count: number }[];
  recent: CollectionRequest[];
}

export interface OperatorStats {
  totalAssigned: number;
  newAssigned: number;
  scheduled: number;
  collected: number;
  completed: number;
  totalCollectedKg: number;
  statusStats: { status: RequestStatus; count: number }[];
  categoryDistribution: { name: string; weight: number }[];
}

export interface AdminStats {
  totalCustomers: number;
  totalOperators: number;
  totalRequests: number;
  pendingRequests: number;
  scheduledPickups: number;
  completedRequests: number;
  totalWasteKg: number;
  totalRecycledKg: number;
  totalRevenue: number;
  monthlyRequests: { month: string; count: number }[];
  monthlyRevenue: { month: string; revenue: number }[];
  categoryDistribution: { name: string; weight: number }[];
  recycledVsNon: { name: string; value: number }[];
  statusDistribution: { status: RequestStatus; count: number }[];
  areaStats?: { area: string; count: number; weight: number }[];
  centerPerformance?: { center: string; recycledKg: number; processed: number }[];
}
