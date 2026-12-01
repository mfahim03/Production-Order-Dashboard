import mongoose, { type PipelineStage } from "mongoose";
import { Order, OrderStatus } from "../models/Order";
import { HttpError } from "../middleware/errorHandler";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Returns a 0–100 heuristic: up to 50 points each for quantity and due-date urgency. */
export function calculatePriorityScore(order: { quantity: number; dueDate: Date | string }) {
  const dueDate = order.dueDate instanceof Date ? order.dueDate : new Date(order.dueDate);
  const dueDay = Date.UTC(dueDate.getUTCFullYear(), dueDate.getUTCMonth(), dueDate.getUTCDate());
  const today = new Date();
  const todayDay = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const daysUntilDue = Math.ceil((dueDay - todayDay) / DAY_MS);

  const quantityPoints = Math.min(order.quantity / 1000, 1) * 50;
  const urgencyPoints = Math.max(0, Math.min(1, (30 - daysUntilDue) / 30)) * 50;
  return Math.round(quantityPoints + urgencyPoints);
}

function withPriorityScore<T extends { quantity: number; dueDate: Date | string }>(order: T) {
  return { ...order, priorityScore: calculatePriorityScore(order) };
}

export type OrderSortField = "quantity" | "priorityScore" | "dueDate" | "status";
export type SortOrder = "asc" | "desc";

export async function listOrders(opts: {
  page: number;
  limit: number;
  status?: OrderStatus;
  sortBy?: OrderSortField;
  sortOrder?: SortOrder;
}) {
  const filter = opts.status ? { status: opts.status } : {};
  const sortBy = opts.sortBy ?? "dueDate";
  const sortOrder = opts.sortOrder ?? "asc";
  const direction = sortOrder === "asc" ? 1 : -1;
  const skip = (opts.page - 1) * opts.limit;

  const pipeline: PipelineStage[] = [{ $match: filter }];
  const computedFields = {
    completedLast: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] },
  } as Record<string, any>;

  if (sortBy === "priorityScore") {
    computedFields.priorityScore = {
      $round: [
        {
          $add: [
            { $multiply: [{ $min: [{ $divide: ["$quantity", 1000] }, 1] }, 50] },
            {
              $multiply: [
                {
                  $min: [
                    {
                      $max: [
                        {
                          $divide: [
                            {
                              $subtract: [
                                30,
                                {
                                  $dateDiff: {
                                    startDate: { $dateTrunc: { date: "$$NOW", unit: "day", timezone: "UTC" } },
                                    endDate: { $dateTrunc: { date: "$dueDate", unit: "day", timezone: "UTC" } },
                                    unit: "day",
                                  },
                                },
                              ],
                            },
                            30,
                          ],
                        },
                        0,
                      ],
                    },
                    1,
                  ],
                },
                50,
              ],
            },
          ],
        },
        0,
      ],
    };
  }

  pipeline.push(
    { $addFields: computedFields },
    { $sort: { completedLast: 1, [sortBy]: direction, _id: 1 } },
    {
      $facet: {
        items: [{ $skip: skip }, { $limit: opts.limit }, { $unset: "completedLast" }],
        metadata: [{ $count: "total" }],
      },
    },
  );

  type ListedOrder = { quantity: number; dueDate: Date; priorityScore?: number };
  const [result] = await Order.aggregate<{
    items: ListedOrder[];
    metadata: Array<{ total: number }>;
  }>(pipeline);
  const total = result.metadata[0]?.total ?? 0;
  const items = sortBy === "priorityScore" ? result.items : result.items.map(withPriorityScore);

  return { items, total, page: opts.page, limit: opts.limit };
}

export async function createOrder(data: { productName: string; quantity: number; dueDate: Date }) {
  const order = await Order.create(data);
  return withPriorityScore(order.toObject());
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, "Invalid order id");
  const order = await Order.findByIdAndUpdate(id, { status }, { new: true, runValidators: true });
  if (!order) throw new HttpError(404, "Order not found");
  return withPriorityScore(order.toObject());
}
