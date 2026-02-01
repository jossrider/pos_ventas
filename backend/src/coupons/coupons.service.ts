import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Coupon } from './entities/coupon.entity';
import { Repository } from 'typeorm';
import { endOfDay, isAfter } from 'date-fns';

@Injectable()
export class CouponsService {
  constructor(@InjectRepository(Coupon) private readonly couponRepository: Repository<Coupon>) {}

  create(createCouponDto: CreateCouponDto) {
    return this.couponRepository.save(createCouponDto);
  }

  findAll() {
    return this.couponRepository.find();
  }

  async findOne(id: number) {
    const coupon = await this.couponRepository.findOneBy({ id });
    if (!coupon) {
      throw new NotFoundException(`El cupon con ID: ${id} no existe!`);
    }
    return coupon;
  }

  async update(id: number, updateCouponDto: UpdateCouponDto) {
    const coupon = await this.findOne(id);
    if (!coupon) {
      throw new NotFoundException(`El cupon con ID: ${id} no existe!`);
    }
    Object.assign(coupon, updateCouponDto);
    return await this.couponRepository.save(coupon);
  }

  async remove(id: number) {
    const coupon = await this.findOne(id);
    if (!coupon) {
      throw new NotFoundException(`El cupon con ID: ${id} no existe!`);
    }
    await this.couponRepository.remove(coupon);
    return { message: `Cupon #${id} eliminado` };
  }

  async applyCoupon(name: string) {
    const coupon = await this.couponRepository.findOneBy({ name });
    if (!coupon) {
      throw new NotFoundException('El coupon no existe!');
    }
    const currentDate = new Date();
    const expirationdate = endOfDay(coupon.expirationDate);
    if (isAfter(currentDate, expirationdate)) {
      throw new BadRequestException('Cúpon ya expirado!');
    }
    return { message: 'Cupón válido!', ...coupon };
  }
}
