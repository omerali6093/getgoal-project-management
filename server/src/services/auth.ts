import bcrypt from "bcrypt";
import { createHash, randomBytes } from "crypto";
import { Prisma } from "@prisma/client";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { db } from "../database/db";

export const REFRESH_MS = 7 * 24 * 60 * 60 * 1000;
export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

async function issue(userId: string) {
  const user = await db.user.findUniqueOrThrow({ where: { id: userId },
    select: { id: true, name: true, email: true, role: true, department: true } });
  const refreshToken = randomBytes(48).toString("hex");
  await db.refreshToken.create({ data: { userId, tokenHash: hash(refreshToken), expiresAt: new Date(Date.now() + REFRESH_MS) } });
  const accessToken = jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: "15m" });
  return { user, accessToken, refreshToken };
}

export async function login(email: string, password: string) {
  const user = await db.user.findUnique({ where: { email } });
  if (!user?.isActive || !(await bcrypt.compare(password, user.passwordHash)))
    throw new HttpError(401, "Email or password is incorrect");
  return issue(user.id);
}

export async function register(name: string, email: string, password: string) {
  let userId: string;
  try {
    const user = await db.user.create({
      data: { name, email, passwordHash: await bcrypt.hash(password, 12) },
      select: { id: true },
    });
    userId = user.id;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    )
      throw new HttpError(409, "That email is already in use");
    throw error;
  }
  return issue(userId);
}

export async function refresh(token: string) {
  const row = await db.refreshToken.findUnique({ where: { tokenHash: hash(token) }, include: { user: true } });
  if (!row || row.expiresAt < new Date() || !row.user.isActive) throw new HttpError(401, "Sign in again");
  const { count } = await db.refreshToken.updateMany({ where: { id: row.id, revokedAt: null }, data: { revokedAt: new Date() } });
  if (!count) { // a used token was replayed: end every session
    await db.refreshToken.updateMany({ where: { userId: row.userId }, data: { revokedAt: new Date() } });
    throw new HttpError(401, "Sign in again");
  }
  return issue(row.userId);
}

export const logout = (token: string) =>
  db.refreshToken.updateMany({ where: { tokenHash: hash(token) }, data: { revokedAt: new Date() } });
