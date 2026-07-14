import { CreateTransactionPayload, Product, Transaction } from '../types/domain';
import { API_BASE_URL } from './config';

export class ApiError extends Error {}

async function parseJsonSafely(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function extractErrorMessage(body: unknown, fallback: string): string {
  if (body && typeof body === 'object' && 'message' in body) {
    const { message } = body as { message: unknown };
    if (Array.isArray(message)) {
      return message.join('\n');
    }
    if (typeof message === 'string') {
      return message;
    }
  }
  return fallback;
}

export async function getProducts(): Promise<Product[]> {
  const response = await fetch(`${API_BASE_URL}/products`);
  const body = await parseJsonSafely(response);
  if (!response.ok) {
    throw new ApiError(extractErrorMessage(body, 'No pudimos cargar el catálogo'));
  }
  return body as Product[];
}

export async function createTransaction(payload: CreateTransactionPayload): Promise<Transaction> {
  const response = await fetch(`${API_BASE_URL}/transactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = await parseJsonSafely(response);
  if (!response.ok) {
    throw new ApiError(extractErrorMessage(body, 'No pudimos procesar el pago'));
  }
  return body as Transaction;
}
