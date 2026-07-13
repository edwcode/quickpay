import { Module } from '@nestjs/common';
import { ProductsController } from './infrastructure/products.controller';
import { ProductsService } from './application/products.service';
import { InMemoryProductRepository } from './infrastructure/in-memory-product.repository';
import { PRODUCT_REPOSITORY } from './domain/product.repository';

@Module({
  controllers: [ProductsController],
  providers: [
    ProductsService,
    { provide: PRODUCT_REPOSITORY, useClass: InMemoryProductRepository },
  ],
  exports: [ProductsService, PRODUCT_REPOSITORY],
})
export class ProductsModule {}
