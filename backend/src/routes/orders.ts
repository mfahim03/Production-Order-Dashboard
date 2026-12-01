import { NextFunction, Request, Response, Router } from "express";
import { createOrderSchema, listQuerySchema, updateStatusSchema } from "../schemas/order";
import * as orderService from "../services/orderService";

export const ordersRouter = Router();

const wrap =
  (fn: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) =>
    fn(req, res).catch(next);

ordersRouter.get("/", wrap(async (req, res) => {
  const query = listQuerySchema.parse(req.query);
  res.json(await orderService.listOrders(query));
}));

ordersRouter.post("/", wrap(async (req, res) => {
  const data = createOrderSchema.parse(req.body);
  res.status(201).json(await orderService.createOrder(data));
}));

ordersRouter.patch("/:id", wrap(async (req, res) => {
  const { status } = updateStatusSchema.parse(req.body);
  res.json(await orderService.updateOrderStatus(req.params.id as string, status));
}));