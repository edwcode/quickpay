import { calculateIva } from './calculate-tax';

describe('calculateIva', () => {
  it('applies the 19% VAT rate', () => {
    expect(calculateIva(100000)).toBe(19000);
  });

  it('rounds to the nearest cent', () => {
    expect(calculateIva(1)).toBe(0);
    expect(calculateIva(45000)).toBe(8550);
  });

  it('returns zero for a zero subtotal', () => {
    expect(calculateIva(0)).toBe(0);
  });
});
