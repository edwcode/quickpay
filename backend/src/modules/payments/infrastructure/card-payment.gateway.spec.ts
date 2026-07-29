import { of, throwError } from 'rxjs';
import { AxiosError, AxiosHeaders } from 'axios';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { CardPaymentGateway } from './card-payment.gateway';
import { ChargeCardCommand } from '../domain/payment-gateway.port';

function buildConfig(overrides: Record<string, string> = {}) {
  const values: Record<string, string> = {
    PAYMENTS_API_BASE_URL: 'https://api-sandbox.example/v1',
    PAYMENTS_API_PUBLIC_KEY: 'pub_test_key',
    PAYMENTS_API_PRIVATE_KEY: 'prv_test_key',
    PAYMENTS_API_INTEGRITY_SECRET: 'secret',
    ...overrides,
  };
  return {
    get: jest.fn((key: string) => values[key]),
    getOrThrow: jest.fn((key: string) => {
      if (!values[key]) throw new Error(`Missing config ${key}`);
      return values[key];
    }),
  } as unknown as ConfigService;
}

const command: ChargeCardCommand = {
  reference: 'ref-1',
  amountInCents: 10000,
  currency: 'COP',
  customerEmail: 'buyer@example.com',
  card: {
    number: '4242424242424242',
    cvc: '123',
    expMonth: '12',
    expYear: '29',
    holderName: 'Jane Doe',
  },
};

describe('CardPaymentGateway', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('charges a card and resolves as APPROVED once the gateway settles', async () => {
    const http = {
      get: jest
        .fn()
        .mockReturnValueOnce(
          of({
            data: {
              data: {
                presigned_acceptance: { acceptance_token: 'accept-token' },
              },
            },
          }),
        )
        .mockReturnValueOnce(
          of({ data: { data: { id: 'gateway-tx-1', status: 'APPROVED' } } }),
        ),
      post: jest
        .fn()
        .mockReturnValueOnce(
          of({
            data: { data: { id: 'tok_1', brand: 'VISA', last_four: '4242' } },
          }),
        )
        .mockReturnValueOnce(
          of({ data: { data: { id: 'gateway-tx-1', status: 'PENDING' } } }),
        ),
    } as unknown as HttpService;

    const gateway = new CardPaymentGateway(http, buildConfig());

    const result = await gateway.charge(command);

    expect(result).toEqual({
      status: 'APPROVED',
      gatewayTransactionId: 'gateway-tx-1',
      cardBrand: 'VISA',
      cardLastFour: '4242',
      declineReason: undefined,
    });
    expect(http.post).toHaveBeenNthCalledWith(
      1,
      'https://api-sandbox.example/v1/tokens/cards',
      expect.objectContaining({ number: command.card.number }),
      expect.any(Object),
    );
  });

  it('maps a DECLINED gateway status to a declined charge result', async () => {
    const http = {
      get: jest
        .fn()
        .mockReturnValueOnce(
          of({
            data: {
              data: {
                presigned_acceptance: { acceptance_token: 'accept-token' },
              },
            },
          }),
        )
        .mockReturnValueOnce(
          of({
            data: {
              data: {
                id: 'gateway-tx-2',
                status: 'DECLINED',
                status_message: 'insufficient funds',
              },
            },
          }),
        ),
      post: jest
        .fn()
        .mockReturnValueOnce(
          of({
            data: { data: { id: 'tok_2', brand: 'VISA', last_four: '1111' } },
          }),
        )
        .mockReturnValueOnce(
          of({ data: { data: { id: 'gateway-tx-2', status: 'PENDING' } } }),
        ),
    } as unknown as HttpService;

    const gateway = new CardPaymentGateway(http, buildConfig());

    const result = await gateway.charge(command);

    expect(result.status).toBe('DECLINED');
    expect(result.declineReason).toBe('insufficient funds');
  });

  it('keeps polling while the transaction stays PENDING', async () => {
    const http = {
      get: jest
        .fn()
        .mockReturnValueOnce(
          of({
            data: {
              data: {
                presigned_acceptance: { acceptance_token: 'accept-token' },
              },
            },
          }),
        )
        .mockReturnValueOnce(
          of({ data: { data: { id: 'gateway-tx-3', status: 'PENDING' } } }),
        )
        .mockReturnValueOnce(
          of({ data: { data: { id: 'gateway-tx-3', status: 'APPROVED' } } }),
        ),
      post: jest
        .fn()
        .mockReturnValueOnce(
          of({
            data: { data: { id: 'tok_3', brand: 'VISA', last_four: '4242' } },
          }),
        )
        .mockReturnValueOnce(
          of({ data: { data: { id: 'gateway-tx-3', status: 'PENDING' } } }),
        ),
    } as unknown as HttpService;

    const gateway = new CardPaymentGateway(http, buildConfig());

    const chargePromise = gateway.charge(command);
    await jest.advanceTimersByTimeAsync(2000);
    const result = await chargePromise;

    expect(result.status).toBe('APPROVED');
    expect(http.get).toHaveBeenCalledTimes(3);
  });

  it('returns ERROR when the gateway keeps the transaction PENDING past the poll limit', async () => {
    const http = {
      get: jest
        .fn()
        .mockReturnValueOnce(
          of({
            data: {
              data: {
                presigned_acceptance: { acceptance_token: 'accept-token' },
              },
            },
          }),
        )
        .mockReturnValue(
          of({ data: { data: { id: 'gateway-tx-4', status: 'PENDING' } } }),
        ),
      post: jest
        .fn()
        .mockReturnValueOnce(
          of({
            data: { data: { id: 'tok_4', brand: 'VISA', last_four: '4242' } },
          }),
        )
        .mockReturnValueOnce(
          of({ data: { data: { id: 'gateway-tx-4', status: 'PENDING' } } }),
        ),
    } as unknown as HttpService;

    const gateway = new CardPaymentGateway(http, buildConfig());

    const chargePromise = gateway.charge(command);
    await jest.advanceTimersByTimeAsync(2000 * 8);
    const result = await chargePromise;

    expect(result.status).toBe('ERROR');
  });

  it('returns ERROR with the gateway reason when tokenization fails', async () => {
    const axiosError = new AxiosError(
      'Request failed',
      'ERR',
      undefined,
      undefined,
      {
        status: 422,
        statusText: 'Unprocessable Entity',
        headers: new AxiosHeaders(),
        config: { headers: new AxiosHeaders() },
        data: { error: { reason: 'Invalid card number' } },
      },
    );

    const http = {
      get: jest.fn().mockReturnValueOnce(
        of({
          data: {
            data: {
              presigned_acceptance: { acceptance_token: 'accept-token' },
            },
          },
        }),
      ),
      post: jest.fn().mockReturnValueOnce(throwError(() => axiosError)),
    } as unknown as HttpService;

    const gateway = new CardPaymentGateway(http, buildConfig());

    const result = await gateway.charge(command);

    expect(result.status).toBe('ERROR');
    expect(result.declineReason).toBe('Invalid card number');
  });

  it('omits the integrity signature when no secret is configured', async () => {
    const http = {
      get: jest
        .fn()
        .mockReturnValueOnce(
          of({
            data: {
              data: {
                presigned_acceptance: { acceptance_token: 'accept-token' },
              },
            },
          }),
        )
        .mockReturnValueOnce(
          of({ data: { data: { id: 'gateway-tx-5', status: 'APPROVED' } } }),
        ),
      post: jest
        .fn()
        .mockReturnValueOnce(
          of({
            data: { data: { id: 'tok_5', brand: 'VISA', last_four: '4242' } },
          }),
        )
        .mockReturnValueOnce(
          of({ data: { data: { id: 'gateway-tx-5', status: 'PENDING' } } }),
        ),
    } as unknown as HttpService;

    const gateway = new CardPaymentGateway(
      http,
      buildConfig({ PAYMENTS_API_INTEGRITY_SECRET: '' }),
    );

    await gateway.charge(command);

    const transactionCallBody = (http.post as jest.Mock).mock.calls[1][1];
    expect(transactionCallBody.signature).toBeUndefined();
  });

  it('includes the VAT breakdown when taxInCents is provided', async () => {
    const http = {
      get: jest
        .fn()
        .mockReturnValueOnce(
          of({
            data: {
              data: {
                presigned_acceptance: { acceptance_token: 'accept-token' },
              },
            },
          }),
        )
        .mockReturnValueOnce(
          of({ data: { data: { id: 'gateway-tx-6', status: 'APPROVED' } } }),
        ),
      post: jest
        .fn()
        .mockReturnValueOnce(
          of({
            data: { data: { id: 'tok_6', brand: 'VISA', last_four: '4242' } },
          }),
        )
        .mockReturnValueOnce(
          of({ data: { data: { id: 'gateway-tx-6', status: 'PENDING' } } }),
        ),
    } as unknown as HttpService;

    const gateway = new CardPaymentGateway(http, buildConfig());

    await gateway.charge({ ...command, taxInCents: 1900 });

    const transactionCallBody = (http.post as jest.Mock).mock.calls[1][1];
    expect(transactionCallBody.taxes).toEqual([
      { type: 'VAT', amount_in_cents: 1900 },
    ]);
  });

  it('omits the taxes field when taxInCents is not provided', async () => {
    const http = {
      get: jest
        .fn()
        .mockReturnValueOnce(
          of({
            data: {
              data: {
                presigned_acceptance: { acceptance_token: 'accept-token' },
              },
            },
          }),
        )
        .mockReturnValueOnce(
          of({ data: { data: { id: 'gateway-tx-7', status: 'APPROVED' } } }),
        ),
      post: jest
        .fn()
        .mockReturnValueOnce(
          of({
            data: { data: { id: 'tok_7', brand: 'VISA', last_four: '4242' } },
          }),
        )
        .mockReturnValueOnce(
          of({ data: { data: { id: 'gateway-tx-7', status: 'PENDING' } } }),
        ),
    } as unknown as HttpService;

    const gateway = new CardPaymentGateway(http, buildConfig());

    await gateway.charge(command);

    const transactionCallBody = (http.post as jest.Mock).mock.calls[1][1];
    expect(transactionCallBody.taxes).toBeUndefined();
  });
});
