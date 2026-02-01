import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { TransactionContents, Transaction } from './entities/transaction.entity';
import { Between, FindManyOptions, Repository } from 'typeorm';
import { Product } from '../products/entities/product.entity';
import { endOfDay, isValid, parseISO, startOfDay } from 'date-fns';
import { CouponsService } from '../coupons/coupons.service';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction) private readonly transactionRepository: Repository<Transaction>,
    @InjectRepository(TransactionContents) private readonly transactionContentsRepository: Repository<TransactionContents>,
    @InjectRepository(Product) private readonly productRepository: Repository<Product>,
    private readonly couponService: CouponsService,
  ) {}

  async create(createTransactionDto: CreateTransactionDto) {
    await this.productRepository.manager.transaction(async (transactionManager) => {
      const transaction = new Transaction();
      const total = createTransactionDto.contents.reduce((total, item) => total + item.quantity * item.price, 0);
      transaction.total = total;
      if (createTransactionDto.coupon) {
        const coupon = await this.couponService.applyCoupon(createTransactionDto.coupon);
        const discount = (coupon.percentage / 100) * total;
        transaction.discount = discount;
        transaction.coupon = coupon.name;
        transaction.total -= discount;
      }
      for (const contents of createTransactionDto.contents) {
        const product = await transactionManager.findOneBy(Product, { id: contents.productId });
        const errors: string[] = [];
        if (!product) {
          errors.push(`El producto con el ID: ${contents.productId} no fue encontrado!`);
          throw new NotFoundException(errors);
        }
        if (product.inventory < contents.quantity) {
          errors.push(`Stock insuficiente del producto ${product.name}`);
          throw new BadRequestException(errors);
        }
        product.inventory -= contents.quantity;
        // Crear instancia de TransactionContents
        const transactionContents = new TransactionContents();
        transactionContents.price = contents.price;
        transactionContents.product = product;
        transactionContents.quantity = contents.quantity;
        transactionContents.transaction = transaction;
        await transactionManager.save(transaction);
        await transactionManager.save(transactionContents);
      }
    });
    return { message: 'Venta almacenada correctamente!' };
  }

  findAll(transactioDate?: string) {
    const options: FindManyOptions<Transaction> = {
      relations: { contents: true },
    };
    if (transactioDate) {
      const date = parseISO(transactioDate);
      if (!isValid(date)) {
        throw new BadRequestException('Fecha no válida!');
      }
      const start = startOfDay(date);
      const end = endOfDay(date);
      options.where = {
        transactionDate: Between(start, end),
      };
    }
    return this.transactionRepository.find(options);
  }

  async findOne(id: number) {
    const transaction = await this.transactionRepository.findOne({ where: { id }, relations: { contents: true } });
    if (!transaction) {
      throw new NotFoundException('Transacción no encontrada!');
    }
    return transaction;
  }

  update(id: number, updateTransactionDto: UpdateTransactionDto) {
    return `This action updates a #${id} transaction`;
  }

  async remove(id: number) {
    const transaction = await this.findOne(id);
    for (const contents of transaction.contents) {
      const product = await this.productRepository.findOneBy({ id: contents.product.id });
      if (!product) {
        throw new NotFoundException('Producto no encontrado!');
      }
      product.inventory += contents.quantity;
      await this.productRepository.save(product);
      const transactionContents = await this.transactionContentsRepository.findOneBy({ id: contents.id });
      if (!transactionContents) {
        throw new NotFoundException('Detalles no encontrados!');
      }
      await this.transactionContentsRepository.remove(transactionContents);
    }
    await this.transactionRepository.remove(transaction);
    return { message: 'Venta eliminada!' };
  }
}
