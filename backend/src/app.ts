import express from "express";
import cors from "cors";
import { ordersRouter } from "./routes/orders";
import { errorHandler } from "./middleware/errorHandler";

export const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/orders", ordersRouter);

app.use(errorHandler);