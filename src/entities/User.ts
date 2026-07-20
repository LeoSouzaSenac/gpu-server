import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from "typeorm";
import { Score } from "./Score";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column()
  name!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  passwordHash!: string;

  @Column()
  turma!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToMany(() => Score, (score) => score.user)
  scores!: Score[];
}
