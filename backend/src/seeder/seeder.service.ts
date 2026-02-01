import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from '../categories/entities/category.entity';
import { Product } from '../products/entities/product.entity';
import { Repository, DataSource } from 'typeorm';
import { categories } from './data/categories';
import { products } from './data/products';
import { Coupon } from '../coupons/entities/coupon.entity';
import { coupons } from './data/coupons';

@Injectable()
export class SeederService {
  constructor(
    @InjectRepository(Category) private readonly categoryRepository: Repository<Category>,
    @InjectRepository(Product) private readonly productRepository: Repository<Product>,
    @InjectRepository(Coupon) private readonly couponRepository: Repository<Coupon>,
    private dataSource: DataSource,
  ) {}

  async onModuleInit() {
    const connection = this.dataSource;
    await connection.dropDatabase();
    await connection.synchronize(true);
  }

  async seed() {
    await this.categoryRepository.save(categories);
    await this.couponRepository.save(coupons);
    for await (const seedProduct of products) {
      const category = await this.categoryRepository.findOneBy({ id: seedProduct.categoryId });
      const product = new Product();
      product.name = seedProduct.name;
      product.image = seedProduct.image;
      product.price = seedProduct.price;
      product.inventory = seedProduct.inventory;
      product.category = category!;
      await this.productRepository.save(product);
    }
  }
}
