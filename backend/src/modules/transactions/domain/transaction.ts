export type TransactionStatus = 'PENDING' | 'APPROVED' | 'DECLINED' | 'ERROR';

export interface TransactionItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPriceInCents: number;
}

export interface Transaction {
  id: string;
  reference: string;
  status: TransactionStatus;
  subtotalInCents: number;
  taxInCents: number;
  amountInCents: number;
  currency: string;
  customerEmail: string;
  items: TransactionItem[];
  gatewayTransactionId?: string;
  cardBrand?: string;
  cardLastFour?: string;
  declineReason?: string;
  createdAt: Date;
  updatedAt: Date;
}
