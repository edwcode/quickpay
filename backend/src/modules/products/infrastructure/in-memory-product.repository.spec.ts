import { InMemoryProductRepository } from './in-memory-product.repository';

describe('InMemoryProductRepository', () => {
  let repository: InMemoryProductRepository;

  beforeEach(() => {
    repository = new InMemoryProductRepository();
  });

  it('lists every seeded product', async () => {
    const products = await repository.findAll();
    expect(products.length).toBeGreaterThan(0);
  });

  it('finds a product by id', async () => {
    const product = await repository.findById('nova-beat');
    expect(product?.name).toBe('Audífonos Nova Beat');
  });

  it('returns null for an unknown id', async () => {
    const product = await repository.findById('does-not-exist');
    expect(product).toBeNull();
  });

  it('decrements stock without going negative', async () => {
    const before = await repository.findById('nova-power');
    const updated = await repository.decrementStock('nova-power', 5);
    expect(updated.stock).toBe((before?.stock ?? 0) - 5);

    const clamped = await repository.decrementStock('nova-power', 999);
    expect(clamped.stock).toBe(0);
  });

  it('throws when decrementing stock of an unknown product', async () => {
    await expect(repository.decrementStock('ghost', 1)).rejects.toThrow(
      'ghost',
    );
  });

  it('does not leak mutable references between calls', async () => {
    const first = await repository.findAll();
    first[0].stock = -999;
    const second = await repository.findAll();
    expect(second[0].stock).not.toBe(-999);
  });
});
