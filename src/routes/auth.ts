import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../data-source";
import { User } from "../entities/User";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();

function signToken(userId: string) {
  return jwt.sign({ userId }, process.env.JWT_SECRET as string, { expiresIn: "30d" });
}

function publicUser(user: User) {
  return { id: user.id, name: user.name, email: user.email, turma: user.turma };
}

router.post("/register", async (req, res) => {
  const { name, email, password, turma } = req.body ?? {};
  if (!name || !email || !password || !turma) {
    return res.status(400).json({ error: "Preencha nome, email, turma e senha." });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: "A senha precisa ter pelo menos 6 caracteres." });
  }

  const repo = AppDataSource.getRepository(User);
  const existing = await repo.findOneBy({ email: String(email).toLowerCase() });
  if (existing) {
    return res.status(409).json({ error: "Já existe uma conta cadastrada com esse email." });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = repo.create({ name, email: String(email).toLowerCase(), passwordHash, turma });
  await repo.save(user);

  res.status(201).json({ token: signToken(user.id), user: publicUser(user) });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    return res.status(400).json({ error: "Preencha email e senha." });
  }

  const repo = AppDataSource.getRepository(User);
  const user = await repo.findOneBy({ email: String(email).toLowerCase() });
  if (!user) return res.status(401).json({ error: "Email ou senha incorretos." });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Email ou senha incorretos." });

  res.json({ token: signToken(user.id), user: publicUser(user) });
});

router.get("/me", requireAuth, async (req: AuthRequest, res) => {
  const repo = AppDataSource.getRepository(User);
  const user = await repo.findOneBy({ id: req.userId });
  if (!user) return res.status(404).json({ error: "Usuário não encontrado." });
  res.json(publicUser(user));
});

export default router;
