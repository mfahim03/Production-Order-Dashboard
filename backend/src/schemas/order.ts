import { z } from "zod";
import { ORDER_STATUSES } from "../models/Order";

export const createOrderSchema = z.object({
  productName: z.string().trim().min(1, "Product name is required").max(200),
  quantity: z.number().int().positive("Quantity must be a positive integer"),
  dueDate: z.coerce.date({ error: "Due date must be a valid date" }),
});

export const updateStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(ORDER_STATUSES).optional(),
  sortBy: z.enum(["quantity", "priorityScore", "dueDate", "status"]).default("dueDate"),
  sortOrder: z.enum(["asc", "desc"]).default("asc"),
});
