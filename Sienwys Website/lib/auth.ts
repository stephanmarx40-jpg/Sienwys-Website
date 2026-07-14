import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "sienwys_admin";

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 24) {
    throw new Error("AUTH_SECRET must be set to a long random value.");
  }
  return value;
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export async function createSession(userId: string) {
  const payload = JSON.stringify({ userId, exp: Date.now() + 1000 * 60 * 60 * 8 });
  const token = `${Buffer.from(payload).toString("base64url")}.${sign(payload)}`;
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8
  });
}

export function destroySession() {
  cookies().delete(COOKIE_NAME);
}

export async function getCurrentUser() {
  try {
    const token = cookies().get(COOKIE_NAME)?.value;
    if (!token) return null;
    const [encoded, signature] = token.split(".");
    if (!encoded || !signature) return null;

    const payload = Buffer.from(encoded, "base64url").toString("utf8");
    const expected = sign(payload);
    const given = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);
    if (given.length !== expectedBuffer.length) return null;
    if (!timingSafeEqual(given, expectedBuffer)) return null;

    const data = JSON.parse(payload) as { userId?: string; exp?: number };
    if (!data.userId || !data.exp || data.exp < Date.now()) return null;
    return prisma.user.findUnique({ where: { id: data.userId } });
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "ADMIN") redirect("/admin/login");
  return user;
}

export async function verifyLogin(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return null;
  const valid = await bcrypt.compare(password, user.passwordHash);
  return valid ? user : null;
}
