import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { CartService } from './cart.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('cart')
export class CartController {
  constructor(
    private readonly cartService: CartService,
  ) {}

  @Post()
  add(@CurrentUser() user: any, @Body() dto: AddCartItemDto) {
    return this.cartService.add(user.id, dto);
  }

  @Get()
  get(@CurrentUser() user: any) {
    return this.cartService.getCart(user.id);
  }
}