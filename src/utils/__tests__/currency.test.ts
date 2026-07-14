import { formatCOP } from '../currency';

describe('formatCOP', () => {
  it('formats whole cents amounts as COP currency', () => {
    const formatted = formatCOP(1899000);
    expect(formatted).toContain('18.990');
  });

  it('rounds sub-peso remainders', () => {
    expect(formatCOP(150)).toContain('2');
  });
});
