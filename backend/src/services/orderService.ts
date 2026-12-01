import mongoose from "mongoose";
import { Order, OrderStatus } from "../models/Order";
import { HttpError } from "../middleware/errorHandler";

export async function listOrders(opts: { page: number; limit: number; status?: OrderStatus }) {
  const filter = opts.status ? { status: opts.status } : {};
  const [items, total] = await Promise.all([
    Order.find(filter)
      .sort({ dueDate: 1 })
      .skip((opts.page - 1) * opts.limit)
      .limit(opts.limit)
      .lean(),
    Order.countDocuments(filter),
  ]);
  return { items, total, page: opts.page, limit: opts.limit };
}

export function createOrder(data: { productName: string; quantity: number; dueDate: Date }) {
  return Order.create(data);
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, "Invalid order id");
  const order = await Order.findByIdAndUpdate(id, { status }, { new: true, runValidators: true });
  if (!order) throw new HttpError(404, "Order not found");
  return order;
}