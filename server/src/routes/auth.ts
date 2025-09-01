import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { db, type Session } from "../db.js";
import { verifyPassword } from "../security/password.js";
import { signAccessToken } from "../security/jwt.js";
import { generateRefreshToken, hashToken } from "../security/tokens.js";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(128)
});

function safeUser(u: any) {
  const { passwordHash, ...rest } = u;
  return rest;
}

function refreshCookieOptions() {
  const week = 60 * 60 * 24 * 7;
  const secure = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/api/auth",
    maxAge: week
  };
}

// util: "1h", "15m", "7d" -> ms
function parseDurationMs(str: string): number {
  const m = String(str).match(/^(\d+)(ms|s|m|h|d)$/i);
  if (!m) return 0;
  const v = Number(m[1]);
  const u = m[2].toLowerCase();
  switch (u) {
    case "ms": return v;
    case "s": return v * 1000;
    case "m": return v * 60_000;
    case "h": return v * 3_600_000;
    case "d": return v * 86_400_000;
    default: return 0;
  }
}

export async function authRoutes(app: FastifyInstance) {
  // LOGIN
  app.post("/login", async (request, reply) => {
    const parsed = LoginSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ message: "Invalid credentials" });
    }
    const { email, password } = parsed.data;

    const user = db.users.find(u => u.email === email.toLowerCase());
    if (!user || !user.passwordHash || user.isDisabled) {
      return reply.code(401).send({ message: "Invalid credentials" });
    }
    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) {
      return reply.code(401).send({ message: "Invalid credentials" });
    }

    // --- 2FA: se habilitado, cria desafio e NÃO emite tokens ainda
    const twoFAEnabled = Boolean((user as any).twoFAEnabled);
    if (twoFAEnabled) {
      const { generateOtp, hashOtp } = await import("../security/otp.js");
      const rawOtp = generateOtp(6);
      const challengeId = crypto.randomUUID();

      // sessão pendente de 2FA (sem refresh token ainda)
      const otpTtlMs = 5 * 60_000; // 5min
      const session: Session = {
        id: crypto.randomUUID(),
        userId: user.id,
        refreshTokenHash: "", // será gerado após verificar 2FA
        expiresAt: Date.now() + 60 * 60_000, // 1h para concluir o fluxo
        createdAt: new Date().toISOString(),
        userAgent: request.headers["user-agent"],
        ip: request.ip,
        twoFA: {
          enabled: true,
          challengeId,
          otpHash: hashOtp(rawOtp),
          otpExpiresAt: Date.now() + otpTtlMs
        }
      };
      db.sessions.push(session);

      // Em produção você enviaria por email/SMS. No mock, retornamos pro DEV:
      return reply.send({
        twoFactorRequired: true,
        challengeId,
        devOtp: rawOtp // ⚠️ DEV ONLY
      });
    }
    // --- fim 2FA

    // Sem 2FA → fluxo normal: emite access + refresh cookie
    const accessToken = await signAccessToken(
      { sub: user.id, role: user.role, email: user.email },
      process.env.ACCESS_TOKEN_TTL || "15m"
    );

    const rawRefresh = generateRefreshToken();
    const refreshHash = hashToken(rawRefresh);
    const ttlMs = parseDurationMs(process.env.REFRESH_TOKEN_TTL || "7d");

    const session: Session = {
      id: crypto.randomUUID(),
      userId: user.id,
      refreshTokenHash: refreshHash,
      expiresAt: Date.now() + ttlMs,
      createdAt: new Date().toISOString(),
      userAgent: request.headers["user-agent"],
      ip: request.ip
    };
    db.sessions.push(session);

    reply.setCookie("refresh_token", rawRefresh, refreshCookieOptions());

    return reply.send({
      tokenType: "Bearer",
      accessToken,
      expiresIn: process.env.ACCESS_TOKEN_TTL || "15m",
      user: safeUser(user)
    });
  });

  // REFRESH (rota de rotação de refresh token)
  app.post("/refresh", async (request, reply) => {
    const raw = request.cookies["refresh_token"];
    if (!raw) return reply.code(401).send({ message: "Missing token" });

    const hash = hashToken(raw);
    const now = Date.now();
    const sessionIdx = db.sessions.findIndex(s => s.refreshTokenHash === hash && !s.revoked && s.expiresAt > now);
    if (sessionIdx === -1) return reply.code(401).send({ message: "Invalid token" });

    const session = db.sessions[sessionIdx];
    const user = db.users.find(u => u.id === session.userId && !u.isDisabled);
    if (!user) return reply.code(401).send({ message: "Invalid token" });

    // Rotaciona: revoga a antiga e emite nova
    db.sessions[sessionIdx].revoked = true;

    const rawRefresh = generateRefreshToken();
    const refreshHash = hashToken(rawRefresh);
    const ttlMs = parseDurationMs(process.env.REFRESH_TOKEN_TTL || "7d");

    db.sessions.push({
      id: crypto.randomUUID(),
      userId: user.id,
      refreshTokenHash: refreshHash,
      expiresAt: Date.now() + ttlMs,
      createdAt: new Date().toISOString(),
      userAgent: request.headers["user-agent"],
      ip: request.ip
    });

    reply.setCookie("refresh_token", rawRefresh, refreshCookieOptions());

    const accessToken = await signAccessToken(
      { sub: user.id, role: user.role, email: user.email },
      process.env.ACCESS_TOKEN_TTL || "15m"
    );

    return reply.send({
      tokenType: "Bearer",
      accessToken,
      expiresIn: process.env.ACCESS_TOKEN_TTL || "15m",
      user: safeUser(user)
    });
  });

  // ME (testa o access token)
  app.get("/me", async (request, reply) => {
    const header = request.headers.authorization || "";
    const [scheme, token] = header.split(" ");
    if (scheme !== "Bearer" || !token) return reply.code(401).send({ message: "Unauthorized" });
    try {
      const { verifyAccessToken } = await import("../security/jwt.js");
      const payload = await verifyAccessToken<{ sub: string }>(token);
      const user = db.users.find(u => u.id === payload.sub);
      if (!user) return reply.code(401).send({ message: "Unauthorized" });
      return { user: safeUser(user) };
    } catch {
      return reply.code(401).send({ message: "Unauthorized" });
    }
  });

  // 2FA VERIFY
  app.post("/2fa/verify", async (request, reply) => {
    const body = (request.body || {}) as { challengeId?: string; code?: string };
    const { challengeId, code } = body;
    if (!challengeId || !code) return reply.code(400).send({ message: "Invalid payload" });

    const sIdx = db.sessions.findIndex(s => s.twoFA?.challengeId === challengeId && !s.revoked);
    if (sIdx === -1) return reply.code(401).send({ message: "Invalid challenge" });
    const s = db.sessions[sIdx];

    if (!s.twoFA?.otpHash || !s.twoFA?.otpExpiresAt || Date.now() > s.twoFA.otpExpiresAt) {
      return reply.code(401).send({ message: "Expired or missing OTP" });
    }

    const { hashOtp } = await import("../security/otp.js");
    const ok = hashOtp(code) === s.twoFA.otpHash;
    if (!ok) return reply.code(401).send({ message: "Invalid code" });

    const user = db.users.find(u => u.id === s.userId);
    if (!user || user.isDisabled) return reply.code(401).send({ message: "Invalid user" });

    // invalida a sessão pendente e cria uma sessão com refresh
    db.sessions[sIdx].revoked = true;

    const rawRefresh = generateRefreshToken();
    const refreshHash = hashToken(rawRefresh);
    const ttlMs = parseDurationMs(process.env.REFRESH_TOKEN_TTL || "7d");

    db.sessions.push({
      id: crypto.randomUUID(),
      userId: user.id,
      refreshTokenHash: refreshHash,
      expiresAt: Date.now() + ttlMs,
      createdAt: new Date().toISOString(),
      userAgent: request.headers["user-agent"],
      ip: request.ip
    });

    reply.setCookie("refresh_token", rawRefresh, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/auth",
      maxAge: ttlMs / 1000
    });

    const accessToken = await signAccessToken(
      { sub: user.id, role: user.role, email: user.email },
      process.env.ACCESS_TOKEN_TTL || "15m"
    );

    const { passwordHash, ...safe } = user as any;
    return reply.send({
      tokenType: "Bearer",
      accessToken,
      expiresIn: process.env.ACCESS_TOKEN_TTL || "15m",
      user: safe
    });
  });

  // 2FA RESEND
  app.post("/2fa/resend", async (request, reply) => {
    const body = (request.body || {}) as { challengeId?: string };
    const { challengeId } = body;
    if (!challengeId) return reply.code(400).send({ message: "Invalid payload" });

    const sIdx = db.sessions.findIndex(s => s.twoFA?.challengeId === challengeId && !s.revoked);
    if (sIdx === -1) return reply.code(401).send({ message: "Invalid challenge" });

    const { generateOtp, hashOtp } = await import("../security/otp.js");
    const rawOtp = generateOtp(6);
    db.sessions[sIdx].twoFA!.otpHash = hashOtp(rawOtp);
    db.sessions[sIdx].twoFA!.otpExpiresAt = Date.now() + 5 * 60_000;

    return reply.send({ ok: true, devOtp: rawOtp }); // DEV only
  });

  // LOGOUT
  app.post("/logout", async (request, reply) => {
    const raw = request.cookies["refresh_token"];
    if (raw) {
      const hash = hashToken(raw);
      const idx = db.sessions.findIndex(s => s.refreshTokenHash === hash && !s.revoked);
      if (idx !== -1) db.sessions[idx].revoked = true;
    }
    reply.clearCookie("refresh_token", { path: "/api/auth" });
    return reply.send({ ok: true });
  });
}
