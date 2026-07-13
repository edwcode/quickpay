import { ProductsController } from './products.controller';
import { ProductsService } from '../application/products.service';

describe('ProductsController', () => {
  it('delegates findAll to the service', () => {
    const service = {
      findAll: jest.fn().mockReturnValue('all-products'),
    } as unknown as ProductsService;
    const controller = new ProductsController(service);

    expect(controller.findAll()).toBe('all-products');
  });

  it('delegates findOne to the service with the given id', () => {
    const service = {
      findById: jest.fn().mockReturnValue('single-product'),
    } as unknown as ProductsService;
    const controller = new ProductsController(service);

    expect(controller.findOne('nova-beat')).toBe('single-product');
    expect(service.findById).toHaveBeenCalledWith('nova-beat');
  });
});
