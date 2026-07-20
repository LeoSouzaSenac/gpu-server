import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, UpdateDateColumn, Unique } from "typeorm";
import { User } from "./User";

@Entity("scores")
@Unique(["user", "gameSlug"]) // cada aluno tem, no máximo, um registro por jogo — guardamos o melhor resultado
export class Score {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @ManyToOne(() => User, (user) => user.scores, { onDelete: "CASCADE" })
  user!: User;

  @Column()
  subject!: string; // "aula1" | "aula2"

  @Column()
  gameSlug!: string; // "barramento", "montacpu", "simdmimd", etc.

  @Column()
  gameTitle!: string;

  @Column("int", { default: 0 })
  xp!: number;

  @UpdateDateColumn()
  completedAt!: Date;
}
