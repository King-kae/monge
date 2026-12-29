import {
    BadRequestException, Injectable, NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { MenuItem, MenuItemDocument } from '../menu-items/menu-items.schema';
import { Role } from '../users/user.schema';
import { Vendor, VendorDocument, VendorStatus } from '../vendors/vendor.schema';
import { VendorsService } from '../vendors/vendors.service';
import { CreateOrderDto } from './dto/order.dto';
import { Order, OrderDocument, OrderStatus } from './order.schema';

const DELIVERY_FEE = 50_000; // ₦500, in kobo (flat for the MVP)

const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
    [OrderStatus.Pending]: [OrderStatus.Accepted, OrderStatus.Rejected],
    [OrderStatus.Accepted]: [OrderStatus.Preparing],
    [OrderStatus.Preparing]: [OrderStatus.Ready],
    [OrderStatus.Ready]: [OrderStatus.Delivered],
    [OrderStatus.Delivered]: [],
    [OrderStatus.Rejected]: [],
    [OrderStatus.Cancelled]: [],
};

@Injectable()
export class OrdersService {
    constructor(
        @InjectModel(Order.name) private model: Model<OrderDocument>,
        @InjectModel(MenuItem.name) private menuItems: Model<MenuItemDocument>,
        @InjectModel(Vendor.name) private vendorModel: Model<VendorDocument>,
        private vendors: VendorsService,
    ) { }

    /** Creates one order per vendor. Prices always come from the database. */
    async create(userId: string, dto: CreateOrderDto) {
        // merge duplicate lines
        const qty = new Map<string, number>();
        for (const i of dto.items) {
            qty.set(i.menuItemId, (qty.get(i.menuItemId) ?? 0) + i.quantity);
        }
        const ids = [...qty.keys()];

        const found = await this.menuItems.find({ _id: { $in: ids } }).lean();
        if (found.length !== ids.length) {
            throw new BadRequestException('Some items are no longer on the menu');
        }
        const unavailable = found.find((m) => !m.isAvailable);
        if (unavailable) {
            throw new BadRequestException(`"${unavailable.name}" is currently unavailable`);
        }

        const vendorIds = [...new Set(found.map((m) => String(m.vendor)))];
        const vendors = await this.vendorModel.find({ _id: { $in: vendorIds } }).lean();
        for (const v of vendors) {
            if (v.status !== VendorStatus.Approved || !v.isOpen) {
                throw new BadRequestException(`${v.businessName} is not taking orders right now`);
            }
        }

        const now = new Date();
        const docs = vendorIds.map((vid) => {
            const items = found
                .filter((m) => String(m.vendor) === vid)
                .map((m) => ({
                    menuItem: m._id,
                    name: m.name,
                    unitPrice: m.price,
                    quantity: qty.get(String(m._id))!,
                }));
            const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
            return {
                customer: new Types.ObjectId(userId),
                vendor: new Types.ObjectId(vid),
                items,
                subtotal,
                deliveryFee: DELIVERY_FEE,
                total: subtotal + DELIVERY_FEE,
                deliveryAddress: dto.deliveryAddress,
                note: dto.note,
                status: OrderStatus.Pending,
                statusHistory: [{ status: OrderStatus.Pending, at: now }],
            };
        });

        return this.model.insertMany(docs);
    }

    async listMine(userId: string) {
        const oid = new Types.ObjectId(userId);

        // console.log('A mongoose, string id :', (await this.model.find({ customer: userId }).lean()).length);
        // console.log('B mongoose, ObjectId  :', (await this.model.find({ customer: oid }).lean()).length);
        // console.log('C populate only       :', (await this.model.find({ customer: oid }).populate('vendor', 'businessName slug')).length);
        // console.log('D populate + sort     :', (await this.model.find({ customer: oid }).populate('vendor', 'businessName slug').sort({ createdAt: -1 })).length);

        return this.model
            .find({ customer: oid })
            .populate('vendor', 'businessName slug')
            .sort({ createdAt: -1 });
    }
    async listForVendor(userId: string, status?: OrderStatus) {
        const vendor = await this.vendors.requireByOwner(userId);
        return this.model
            .find({ vendor: vendor._id, ...(status ? { status } : {}) })
            .populate('customer', 'name phone')
            .sort({ createdAt: -1 });
    }

    /** Visible to the customer who placed it, the vendor it belongs to, or an admin. */
    async getOne(user: { userId: string; role: Role }, id: string) {
        const order = await this.model.findById(id);
        if (!order) throw new NotFoundException('Order not found');

        let allowed = user.role === Role.Admin || String(order.customer) === user.userId;
        if (!allowed && user.role === Role.Vendor) {
            const vendor = await this.vendorModel.findOne({ owner: user.userId }).select('_id');
            allowed = !!vendor && String(vendor._id) === String(order.vendor);
        }
        // 404 instead of 403 so order IDs can't be probed
        if (!allowed) throw new NotFoundException('Order not found');

        return order.populate([
            { path: 'vendor', select: 'businessName slug' },
            { path: 'customer', select: 'name phone' },
        ]);
    }

    async updateStatusAsVendor(userId: string, id: string, status: OrderStatus) {
        const vendor = await this.vendors.requireByOwner(userId);
        const order = await this.model.findOne({ _id: id, vendor: vendor._id });
        if (!order) throw new NotFoundException('Order not found');
        this.applyTransition(order, status);
        return order.save();
    }

    async cancelAsCustomer(userId: string, id: string) {
        const order = await this.model.findOne({ _id: id, customer: userId });
        if (!order) throw new NotFoundException('Order not found');
        if (order.status !== OrderStatus.Pending) {
            throw new BadRequestException('Only pending orders can be cancelled');
        }
        order.status = OrderStatus.Cancelled;
        order.statusHistory.push({ status: OrderStatus.Cancelled, at: new Date() });
        return order.save();
    }

    private applyTransition(order: OrderDocument, next: OrderStatus) {
        if (!TRANSITIONS[order.status].includes(next)) {
            throw new BadRequestException(`Cannot move an order from ${order.status} to ${next}`);
        }
        order.status = next;
        order.statusHistory.push({ status: next, at: new Date() });
    }
}