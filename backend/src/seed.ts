import { connectDb, disconnectDb } from "./db";
import { Order, OrderStatus } from "./models/Order";

// [product, quantity, status, due date as days from today (negative = overdue)]
const SAMPLE: [string, number, OrderStatus, number][] = [
  ["Aluminium Chassis Frame", 120, "In Progress", 3],
  ["Brake Disc Assembly", 450, "Pending", 5],
  ["Steel Mounting Bracket", 2000, "Pending", 9],
  ["Hydraulic Pump Housing", 80, "In Progress", 2],
  ["Control Panel PCB", 600, "Completed", -4],
  ["Stainless Steel Valve", 340, "Pending", 14],
  ["Rubber Gasket Set", 5000, "Completed", -10],
  ["Planetary Gearbox Unit", 45, "In Progress", 7],
  ["Wiring Harness Type A", 900, "Pending", 1],
  ["Wiring Harness Type B", 750, "Pending", 12],
  ["Cast Iron Flywheel", 60, "In Progress", -2],
  ["LED Indicator Module", 3200, "Completed", -7],
  ["Servo Motor 750W", 150, "Pending", 21],
  ["Conveyor Roller Set", 280, "In Progress", 6],
  ["Pressure Sensor Kit", 410, "Pending", 28],
  ["Bearing Block 6204", 1800, "Completed", -15],
  ["Cooling Fan Assembly", 220, "Pending", 4],
  ["Aluminium Heat Sink", 700, "In Progress", 10],
  ["Pneumatic Cylinder 50mm", 95, "Pending", 16],
  ["Safety Guard Panel", 130, "Completed", -3],
  ["Drive Shaft 1200mm", 40, "Pending", 35],
  ["Power Supply Unit 24V", 520, "In Progress", 8],
  ["Fastener Pack M8", 10000, "Pending", 2],
  ["Linear Guide Rail", 75, "Pending", 18],
];

function daysFromToday(days: number): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

async function main() {
  await connectDb();
  const databaseName = Order.db.name;
  const databaseHost = Order.db.host || "unknown host";
  const databasePort = Order.db.port || "unknown port";
  console.log(`Connected to MongoDB at ${databaseHost}:${databasePort}, database "${databaseName}".`);
  const existing = await Order.countDocuments();
  if (existing > 0 && !process.argv.includes("--force")) {
    console.log(`Found ${existing} existing orders; no changes made. Run "npm run seed -- --force" to replace all orders in "${databaseName}".`);
    return;
  }
  await Order.deleteMany({});
  await Order.insertMany(
    SAMPLE.map(([productName, quantity, status, days]) => ({
      productName,
      quantity,
      status,
      dueDate: daysFromToday(days),
    })),
  );
  console.log(`Seeded ${SAMPLE.length} orders into "${databaseName}".`);
}

main()
  .catch((err) => {
    console.error("Seeding failed", err);
    process.exitCode = 1;
  })
  .finally(disconnectDb);
