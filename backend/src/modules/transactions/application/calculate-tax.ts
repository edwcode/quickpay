const IVA_RATE = 0.19;

export function calculateIva(subtotalInCents: number): number {
  return Math.round(subtotalInCents * IVA_RATE);
}
