import { Injectable } from '@nestjs/common';
import { Product } from '../domain/product';
import { ProductRepository } from '../domain/product.repository';

const SEED_PRODUCTS: Product[] = [
  {
    id: 'nova-beat',
    name: 'Audífonos Nova Beat',
    description:
      'Audífonos inalámbricos con cancelación de ruido y 30h de batería.',
    priceInCents: 18990000,
    currency: 'COP',
    stock: 12,
    imageUrl: 'https://picsum.photos/seed/nova-beat/600/600',
  },
  {
    id: 'nova-fit',
    name: 'Reloj Nova Fit',
    description: 'Smartwatch con monitor de ritmo cardíaco y GPS integrado.',
    priceInCents: 34990000,
    currency: 'COP',
    stock: 8,
    imageUrl: 'https://picsum.photos/seed/nova-fit/600/600',
  },
  {
    id: 'nova-sound',
    name: 'Parlante Nova Sound',
    description:
      'Parlante portátil resistente al agua, 12 horas de reproducción.',
    priceInCents: 12990000,
    currency: 'COP',
    stock: 15,
    imageUrl: 'https://picsum.photos/seed/nova-sound/600/600',
  },
  {
    id: 'nova-power',
    name: 'Cargador Nova Power 20W',
    description:
      'Cargador rápido USB-C compatible con la mayoría de dispositivos.',
    priceInCents: 5990000,
    currency: 'COP',
    stock: 30,
    imageUrl: 'https://picsum.photos/seed/nova-power/600/600',
  },
  {
    id: 'nova-type',
    name: 'Teclado Nova Type',
    description: 'Teclado mecánico compacto con retroiluminación RGB.',
    priceInCents: 21990000,
    currency: 'COP',
    stock: 10,
    imageUrl: 'https://picsum.photos/seed/nova-type/600/600',
  },
];

@Injectable()
export class InMemoryProductRepository implements ProductRepository {
  private readonly products: Product[] = SEED_PRODUCTS.map((product) => ({
    ...product,
  }));

  findAll(): Promise<Product[]> {
    return Promise.resolve(this.products.map((product) => ({ ...product })));
  }

  findById(id: string): Promise<Product | null> {
    const product = this.products.find((item) => item.id === id);
    return Promise.resolve(product ? { ...product } : null);
  }

  decrementStock(id: string, quantity: number): Promise<Product> {
    const product = this.products.find((item) => item.id === id);
    if (!product) {
      return Promise.reject(new Error(`Product ${id} not found`));
    }
    product.stock = Math.max(0, product.stock - quantity);
    return Promise.resolve({ ...product });
  }
}
