import { Router } from "express";
import { AppDataSource } from "../data-source";
import { Score } from "../entities/Score";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();

// Registra (ou atualiza, se for melhor que a anterior) a pontuação de um jogo
router.post("/", requireAuth, async (req: AuthRequest, res) => {
  const { subject, gameSlug, gameTitle, xp } = req.body ?? {};
  if (!subject || !gameSlug || !gameTitle || typeof xp !== "number") {
    return res.status(400).json({ error: "Dados incompletos." });
  }

  const repo = AppDataSource.getRepository(Score);
  let score = await repo.findOne({
    where: { user: { id: req.userId }, gameSlug },
    relations: ["user"],
  });

  if (score) {
    if (xp > score.xp) {
      score.xp = xp;
      score.gameTitle = gameTitle;
      await repo.save(score);
    }
  } else {
    score = repo.create({ user: { id: req.userId } as any, subject, gameSlug, gameTitle, xp });
    await repo.save(score);
  }

  res.status(201).json(score);
});

// Todas as pontuações do aluno logado, pra montar a página de "minha pontuação"
router.get("/me", requireAuth, async (req: AuthRequest, res) => {
  const repo = AppDataSource.getRepository(Score);
  const scores = await repo.find({
    where: { user: { id: req.userId } },
    order: { subject: "ASC", gameSlug: "ASC" },
  });
  const totalXp = scores.reduce((sum, s) => sum + s.xp, 0);
  res.json({ scores, totalXp });
});

export default router;
