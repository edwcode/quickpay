import { randomBytes } from 'crypto';

export function generateReference(): string {
  return `nova-${Date.now()}-${randomBytes(4).toString('hex')}`;
}
