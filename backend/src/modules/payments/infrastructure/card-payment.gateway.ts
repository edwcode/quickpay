import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'crypto';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';
import {
  ChargeCardCommand,
  ChargeResult,
  PaymentGateway,
} from '../domain/payment-gateway.port';

const POLL_INTERVAL_MS = 2000;
const MAX_POLL_ATTEMPTS = 8;

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface GatewayMerchantResponse {
  data: { presigned_acceptance: { acceptance_token: string } };
}

interface GatewayCardTokenResponse {
  data: { id: string; brand: string; last_four: string };
}

interface GatewayTransactionResponse {
  data: { id: string; status: string; status_message?: string };
}

@Injectable()
export class CardPaymentGateway implements PaymentGateway {
  private readonly logger = new Logger(CardPaymentGateway.name);

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {}

  async charge(command: ChargeCardCommand): Promise<ChargeResult> {
    try {
      const acceptanceToken = await this.getAcceptanceToken();
      const cardToken = await this.tokenizeCard(command.card);
      const gatewayTransaction = await this.createTransaction(
        command,
        acceptanceToken,
        cardToken.id,
      );

      const settled = await this.pollUntilSettled(gatewayTransaction.id);

      return {
        status: this.mapStatus(settled.status),
        gatewayTransactionId: settled.id,
        cardBrand: cardToken.brand,
        cardLastFour: cardToken.last_four,
        declineReason: settled.status_message ?? undefined,
      };
    } catch (error) {
      const reason = this.extractErrorMessage(error);
      this.logger.warn(`Card charge failed: ${reason}`);
      return {
        status: 'ERROR',
        gatewayTransactionId: '',
        declineReason: reason,
      };
    }
  }

  private get baseUrl(): string {
    return this.config.getOrThrow<string>('PAYMENTS_API_BASE_URL');
  }

  private async getAcceptanceToken(): Promise<string> {
    const publicKey = this.config.getOrThrow<string>('PAYMENTS_API_PUBLIC_KEY');
    const { data } = await firstValueFrom(
      this.http.get<GatewayMerchantResponse>(
        `${this.baseUrl}/merchants/${publicKey}`,
      ),
    );
    return data.data.presigned_acceptance.acceptance_token;
  }

  private async tokenizeCard(card: ChargeCardCommand['card']) {
    const publicKey = this.config.getOrThrow<string>('PAYMENTS_API_PUBLIC_KEY');
    const { data } = await firstValueFrom(
      this.http.post<GatewayCardTokenResponse>(
        `${this.baseUrl}/tokens/cards`,
        {
          number: card.number,
          exp_month: card.expMonth,
          exp_year: card.expYear,
          cvc: card.cvc,
          card_holder: card.holderName,
        },
        { headers: { Authorization: `Bearer ${publicKey}` } },
      ),
    );
    return data.data;
  }

  private buildIntegritySignature(
    reference: string,
    amountInCents: number,
    currency: string,
  ): string | undefined {
    const secret = this.config.get<string>('PAYMENTS_API_INTEGRITY_SECRET');
    if (!secret) {
      return undefined;
    }
    return createHash('sha256')
      .update(`${reference}${amountInCents}${currency}${secret}`)
      .digest('hex');
  }

  private async createTransaction(
    command: ChargeCardCommand,
    acceptanceToken: string,
    cardTokenId: string,
  ) {
    const privateKey = this.config.getOrThrow<string>(
      'PAYMENTS_API_PRIVATE_KEY',
    );
    const signature = this.buildIntegritySignature(
      command.reference,
      command.amountInCents,
      command.currency,
    );

    const { data } = await firstValueFrom(
      this.http.post<GatewayTransactionResponse>(
        `${this.baseUrl}/transactions`,
        {
          amount_in_cents: command.amountInCents,
          currency: command.currency,
          customer_email: command.customerEmail,
          reference: command.reference,
          acceptance_token: acceptanceToken,
          payment_method: {
            type: 'CARD',
            token: cardTokenId,
            installments: 1,
          },
          ...(signature ? { signature } : {}),
          ...(command.taxInCents
            ? { taxes: [{ type: 'VAT', amount_in_cents: command.taxInCents }] }
            : {}),
        },
        { headers: { Authorization: `Bearer ${privateKey}` } },
      ),
    );
    return data.data;
  }

  private async pollUntilSettled(gatewayTransactionId: string) {
    const privateKey = this.config.getOrThrow<string>(
      'PAYMENTS_API_PRIVATE_KEY',
    );

    for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt += 1) {
      const { data } = await firstValueFrom(
        this.http.get<GatewayTransactionResponse>(
          `${this.baseUrl}/transactions/${gatewayTransactionId}`,
          { headers: { Authorization: `Bearer ${privateKey}` } },
        ),
      );
      const transaction = data.data;
      if (transaction.status !== 'PENDING') {
        return transaction;
      }
      await wait(POLL_INTERVAL_MS);
    }

    return {
      id: gatewayTransactionId,
      status: 'ERROR',
      status_message: 'Gateway confirmation timed out',
    };
  }

  private mapStatus(gatewayStatus: string): ChargeResult['status'] {
    if (gatewayStatus === 'APPROVED') return 'APPROVED';
    if (gatewayStatus === 'DECLINED' || gatewayStatus === 'VOIDED')
      return 'DECLINED';
    return 'ERROR';
  }

  private extractErrorMessage(error: unknown): string {
    if (error instanceof AxiosError) {
      const errorData = error.response?.data as
        { error?: { reason?: string; messages?: unknown } } | undefined;
      return errorData?.error?.reason ?? error.message;
    }
    return error instanceof Error
      ? error.message
      : 'Unknown payment gateway error';
  }
}
