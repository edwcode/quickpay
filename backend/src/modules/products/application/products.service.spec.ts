import { NotFoundException } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductRepository } from '../domain/product.repository';
import { Product } from '../domain/product';

function buildRepositoryStub(
  products: Product[],
): jest.Mocked<ProductRepository> {
  return {
    findAll: jest.fn().mockResolvedValue(products),
    findById: jest
      .fn()
      .mockImplementation(
        async (id: string) => products.find((p) => p.id === id) ?? null,
      ),
    decrementStock: jest.fn(),
  };
}

const sampleProduct: Product = {
  id: 'nova-beat',
  name: 'Audífonos Nova Beat',
  description: 'desc',
  priceInCents: 1000,
  currency: 'COP',
  stock: 5,
  imageUrl: 'https://example.com/img.png',
};

describe('ProductsService', () => {
  it('returns all products from the repository', async () => {
    const repository = buildRepositoryStub([sampleProduct]);
    const service = new ProductsService(repository);

    await expect(service.findAll()).resolves.toEqual([sampleProduct]);
  });

  it('returns a single product by id', async () => {
    const repository = buildRepositoryStub([sampleProduct]);
    const service = new ProductsService(repository);

    await expect(service.findById('nova-beat')).resolves.toEqual(sampleProduct);
  });

  it('throws NotFoundException when the product does not exist', async () => {
    const repository = buildRepositoryStub([]);
    const service = new ProductsService(repository);

    await expect(service.findById('missing')).rejects.toThrow(
      NotFoundException,
    );
  });
});
