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
    imageUrl:
      'https://images.unsplash.com/photo-1713801129175-8e60c67e0412?auto=format&fit=crop&w=600&h=600&q=80',
  },
  {
    id: 'nova-fit',
    name: 'Reloj Nova Fit',
    description: 'Smartwatch con monitor de ritmo cardíaco y GPS integrado.',
    priceInCents: 34990000,
    currency: 'COP',
    stock: 8,
    imageUrl:
      'https://images.unsplash.com/photo-1722153105551-cfea928e80de?auto=format&fit=crop&w=600&h=600&q=80',
  },
  {
    id: 'nova-sound',
    name: 'Parlante Nova Sound',
    description:
      'Parlante portátil resistente al agua, 12 horas de reproducción.',
    priceInCents: 12990000,
    currency: 'COP',
    stock: 15,
    imageUrl:
      'https://images.unsplash.com/photo-1518671678551-911467efe539?auto=format&fit=crop&w=600&h=600&q=80',
  },
  {
    id: 'nova-power',
    name: 'Cargador Nova Power 20W',
    description:
      'Cargador rápido USB-C compatible con la mayoría de dispositivos.',
    priceInCents: 5990000,
    currency: 'COP',
    stock: 30,
    imageUrl:
      'https://images.unsplash.com/photo-1693155257465-f29b58ecadaa?auto=format&fit=crop&w=600&h=600&q=80',
  },
  {
    id: 'nova-type',
    name: 'Teclado Nova Type',
    description: 'Teclado mecánico compacto con retroiluminación RGB.',
    priceInCents: 21990000,
    currency: 'COP',
    stock: 10,
    imageUrl:
      'https://images.unsplash.com/photo-1756388371735-cc845c578200?auto=format&fit=crop&w=600&h=600&q=80',
  },
  {
    id: 'nova-mouse',
    name: 'Mouse Nova Click',
    description: 'Mouse inalámbrico ergonómico con sensor de alta precisión.',
    priceInCents: 8990000,
    currency: 'COP',
    stock: 20,
    imageUrl:
      'https://images.unsplash.com/photo-1615309662146-255e7532957e?auto=format&fit=crop&w=600&h=600&q=80',
  },
  {
    id: 'nova-buds',
    name: 'Audífonos Nova Buds',
    description: 'Audífonos inalámbricos intraauriculares con estuche de carga.',
    priceInCents: 14990000,
    currency: 'COP',
    stock: 18,
    imageUrl:
      'https://images.unsplash.com/photo-1572569979132-b4f10c9ec185?auto=format&fit=crop&w=600&h=600&q=80',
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
