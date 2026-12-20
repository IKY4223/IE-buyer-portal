export type ItemStatus = 'matched' | 'pending';

export type ProcessingStage =
  | 'received'
  | 'matching'
  | 'awaiting_approval'
  | 'confirmed'
  | 'in_fulfillment';

export type PaymentStatus = 'not_invoiced' | 'unpaid' | 'paid';

export type DemoScenarioId =
  | 'received'
  | 'matching'
  | 'awaiting_approval'
  | 'confirmed_unpaid'
  | 'in_fulfillment';

export interface PayerInfo {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note: string;
}

export interface InvoiceInfo {
  number: string;
  filename: string;
  url: string;
  isTraining: boolean;
  note: string;
}

export interface OrderItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: ItemStatus;
  isSimulatedDemo?: boolean;
}

export interface OrderData {
  number: string;
  paymentStatus: PaymentStatus;
  processedCount: number;
  totalCount: number;
  currency: string;
  totalKopecks: number;
  payer: PayerInfo;
  invoice: InvoiceInfo;
  items: OrderItem[];
  processingNote: string;
}

export interface ScenarioState {
  id: DemoScenarioId;
  shortLabel: string;
  description: string;
  processingStage: ProcessingStage;
  paymentStatus: PaymentStatus;
  stageTitle: string;
  whatHappensNow: string;
  whatHappensNext: string;
  requiresBuyerAction: boolean;
  actionRequiredText: string;
  invoiceAvailable: boolean;
  isPreliminaryInvoice: boolean;
  items: OrderItem[];
}