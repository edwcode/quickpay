import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Product } from '../domain/product';
import { PRODUCT_REPOSITORY } from '../domain/product.repository';
import type { ProductRepository } from '../domain/product.repository';

@Injectable()
export class ProductsService {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly products: ProductRepository,
  ) {}

  findAll(): Promise<Product[]> {
    return this.products.findAll();
  }

  async findById(id: string): Promise<Product> {
    const product = await this.products.findById(id);
    if (!product) {
      throw new NotFoundException(`Product ${id} does not exist`);
    }
    return product;
  }
}
