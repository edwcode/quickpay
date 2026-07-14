export interface Product {
  id: string;
  name: string;
  description: string;
  priceInCents: number;
  currency: string;
  stock: number;
  imageUrl: string;
}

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
  amountInCents: number;
  currency: string;
  customerEmail: string;
  items: TransactionItem[];
  gatewayTransactionId?: string;
  cardBrand?: string;
  cardLastFour?: string;
  declineReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CardInput {
  number: string;
  cvc: string;
  expMonth: string;
  expYear: string;
  holderName: string;
}

export interface TransactionItemInput {
  productId: string;
  quantity: number;
}

export interface CreateTransactionPayload {
  items: TransactionItemInput[];
  customerEmail: string;
  card: CardInput;
}
