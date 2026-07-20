import "reflect-metadata";
import { DataSource } from "typeorm";
import { User } from "./entities/User";
import { Score } from "./entities/Score";

export const AppDataSource = new DataSource({
  type: "postgres",
  url: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // necessário pra conectar no Neon (e na maioria dos Postgres gerenciados)
  entities: [User, Score],
  synchronize: true, // cria/atualiza as tabelas automaticamente com base nas entidades — ótimo pra esse projeto, sem precisar escrever migrations na mão
  logging: false,
});
