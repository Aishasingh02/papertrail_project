// Order information returned by the backend
export type Order = {
  id: string;
  reference: string;
  customerName: string;
  email: string;
  service: string;
  receivedOn: string;
  stage: string;
  stageSince: string;
  dueDate: string;
  neededBy: string | null;
  heldFrom: string | null;
  holdReason: string | null;
  late: boolean;
  atRisk: boolean;
};

// Actions available for an order
export type OrderAction = "advance" | "hold" | "resume";

// Order activity history
export type HistoryEntry = {
  id: string;
  action: string;
  oldValue: string | null;
  newValue: string | null;
  changedBy: string;
  createdAt: string;
};

// Customer tracking API response
export type TrackingResult = {
  reference: string;
  customerName: string;
  service: string;
  receivedOn: string;
  stage: string;
  dueDate: string;
  status: {
    late: boolean;
    atRisk: boolean;
  };
};

// Application navigation
export type View = "operations" | "tracking";

// Priority recommendation information
export type PriorityOrder = Order & {
  reason: string;
};