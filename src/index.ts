import "reflect-metadata";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { AppDataSource } from "./data-source";
import authRoutes from "./routes/auth";
import scoreRoutes from "./routes/scores";

dotenv.config();

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN ?? "*").split(",").map((o) => o.trim());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ ok: true, service: "gpu-game-api" });
});

app.use("/auth", authRoutes);
app.use("/scores", scoreRoutes);

const PORT = process.env.PORT || 4000;

AppDataSource.initialize()
  .then(() => {
    console.log("Banco de dados conectado.");
    app.listen(PORT, () => console.log(`API rodando na porta ${PORT}`));
  })
  .catch((err) => {
    console.error("Erro ao conectar no banco:", err);
    process.exit(1);
  });
