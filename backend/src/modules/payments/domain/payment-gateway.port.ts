export interface ChargeCardCommand {
  reference: string;
  amountInCents: number;
  taxInCents?: number;
  currency: string;
  customerEmail: string;
  card: {
    number: string;
    cvc: string;
    expMonth: string;
    expYear: string;
    holderName: string;
  };
}

export type ChargeStatus = 'APPROVED' | 'DECLINED' | 'ERROR';

export interface ChargeResult {
  status: ChargeStatus;
  gatewayTransactionId: string;
  cardBrand?: string;
  cardLastFour?: string;
  declineReason?: string;
}

export const PAYMENT_GATEWAY = Symbol('PAYMENT_GATEWAY');

export interface PaymentGateway {
  charge(command: ChargeCardCommand): Promise<ChargeResult>;
}
