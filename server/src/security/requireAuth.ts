import type { FastifyRequest } from "fastify";
import { verifyAccessToken } from "./jwt.js";
import { db } from "../db.js";

export async function requireAuth(request: FastifyRequest) {
  const header = request.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    const err: any = new Error("Unauthorized");
    err.statusCode = 401;
    throw err;
  }
  const payload = await verifyAccessToken<{ sub: string; role?: string }>(token);
  const user = db.users.find(u => u.id === String(payload.sub));
  if (!user || user.isDisabled) {
    const err: any = new Error("Unauthorized");
    err.statusCode = 401;
    throw err;
  }
  (request as any).user = user; // disponível nos handlers
}
