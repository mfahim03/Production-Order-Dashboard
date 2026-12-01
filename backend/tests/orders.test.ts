import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../src/app";
import { connectDb, disconnectDb } from "../src/db";
import { Order } from "../src/models/Order";

let mongod: MongoMemoryServer;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDb(mongod.getUri());
});

afterAll(async () => {
  await disconnectDb();
  await mongod.stop();
});

beforeEach(async () => {
  await Order.deleteMany({});
});

describe("POST /api/orders", () => {
  it("creates an order with Pending status by default", async () => {
    const res = await request(app)
      .post("/api/orders")
      .send({ productName: "Widget A", quantity: 10, dueDate: "2026-12-20" });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe("Pending");
  });

  it("rejects a non-positive quantity", async () => {
    const res = await request(app)
      .post("/api/orders")
      .send({ productName: "Widget A", quantity: -5, dueDate: "2026-12-20" });
    expect(res.status).toBe(400);
  });

  it("rejects an invalid due date", async () => {
    const res = await request(app)
      .post("/api/orders")
      .send({ productName: "Widget A", quantity: 5, dueDate: "not-a-date" });
    expect(res.status).toBe(400);
  });
});

describe("PATCH /api/orders/:id", () => {
  it("updates status", async () => {
    const created = await Order.create({ productName: "W", quantity: 1, dueDate: new Date() });
    const res = await request(app).patch(`/api/orders/${created._id}`).send({ status: "In Progress" });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("In Progress");
  });

  it("returns 404 for an unknown id", async () => {
    const res = await request(app).patch("/api/orders/000000000000000000000000").send({ status: "Completed" });
    expect(res.status).toBe(404);
  });
});