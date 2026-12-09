import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth";
import productRoutes from "./routes/products";
import alertRoutes from "./routes/alerts";
import { startCron } from "./services/cron";

dotenv.config();

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/alerts", alertRoutes);

app.listen(PORT, () => {
  console.log(`Server aperto in http://localhost:${PORT}`);
});

app.listen(PORT, () => {
  console.log(`Server aperto in http://localhost:${PORT}`);
  startCron();
});
