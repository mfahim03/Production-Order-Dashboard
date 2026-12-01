import { Schema, model, InferSchemaType } from "mongoose";

export const ORDER_STATUSES = ["Pending", "In Progress", "Completed"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

const orderSchema = new Schema(
  {
    productName: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    status: { type: String, enum: ORDER_STATUSES, default: "Pending" },
    dueDate: { type: Date, required: true },
  },
  { timestamps: true }
);

// Supports filtering by status and sorting by due date as the collection grows
orderSchema.index({ status: 1, dueDate: 1 });

export type OrderDoc = InferSchemaType<typeof orderSchema>;
export const Order = model("Order", orderSchema);