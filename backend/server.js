// backend/server.js
import "dotenv/config";
import express from "express";
import cors from "cors";
import { testConnection } from "./db.js";
import authRoutes from "./routes/auth.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.use("/api/auth", authRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PORT, async () => {
  console.log(`Server aperto in: http://localhost:${PORT}`);
  await testConnection();
});
