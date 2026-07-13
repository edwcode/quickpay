import { generateReference } from './generate-reference';

describe('generateReference', () => {
  it('produces a unique, prefixed reference each time', () => {
    const first = generateReference();
    const second = generateReference();

    expect(first).toMatch(/^nova-\d+-[a-f0-9]{8}$/);
    expect(first).not.toBe(second);
  });
});
