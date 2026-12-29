import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { Auth } from '../auth/auth.decorator';
import { CurrentUser } from '../auth/decorators';
import { ParseObjectIdPipe } from '../common/parse-object-id.pipe';
import { Role } from '../users/user.schema';
import {
  CreateOrderDto, ListVendorOrdersDto, UpdateOrderStatusDto,
} from './dto/order.dto';
import { OrdersService } from './orders.service';

type AuthUser = { userId: string; role: Role };

@Controller()
export class OrdersController {
  constructor(private orders: OrdersService) {}

  // customer
  @Auth(Role.Customer) @Post('orders')
  create(@CurrentUser() u: AuthUser, @Body() dto: CreateOrderDto) {
    return this.orders.create(u.userId, dto);
  }

  @Auth(Role.Customer) @Get('orders/mine')
  mine(@CurrentUser() u: AuthUser) { return this.orders.listMine(u.userId); }

  @Auth(Role.Customer) @Patch('orders/:id/cancel')
  cancel(@CurrentUser() u: AuthUser, @Param('id', ParseObjectIdPipe) id: string) {
    return this.orders.cancelAsCustomer(u.userId, id);
  }

  // shared (access is checked inside the service)
  @Auth(Role.Customer, Role.Vendor, Role.Admin) @Get('orders/:id')
  getOne(@CurrentUser() u: AuthUser, @Param('id', ParseObjectIdPipe) id: string) {
    return this.orders.getOne(u, id);
  }

  // vendor
  @Auth(Role.Vendor) @Get('vendor/orders')
  vendorOrders(@CurrentUser() u: AuthUser, @Query() q: ListVendorOrdersDto) {
    return this.orders.listForVendor(u.userId, q.status);
  }

  @Auth(Role.Vendor) @Patch('vendor/orders/:id/status')
  updateStatus(
    @CurrentUser() u: AuthUser,
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.orders.updateStatusAsVendor(u.userId, id, dto.status);
  }
}