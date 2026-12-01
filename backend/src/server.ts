import { app } from "./app";
import { connectDb } from "./db";

const PORT = Number(process.env.PORT) || 3000;

async function main() {
  await connectDb();
  app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
}

main().catch((err) => {
  console.error("Failed to start server", err);
  process.exit(1);
});