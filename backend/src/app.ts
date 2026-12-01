import express from "express";
import cors from "cors";
import { ordersRouter } from "./routes/orders";
import { errorHandler } from "./middleware/errorHandler";
import { connectDb } from "./db";

export const app = express();
const allowedOrigins = (process.env.FRONTEND_ORIGINS ?? "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => callback(null, !origin || allowedOrigins.includes(origin)),
}));
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/orders", (_req, _res, next) => {
  connectDb().then(() => next()).catch(next);
});
app.use("/api/orders", ordersRouter);

app.use(errorHandler);

export default app;
