import { makeUsers, type User } from "./fakers/users.js";
import { hashPassword } from "./security/password.js";

export type Session = {
  id: string;                 // session id
  userId: string;
  refreshTokenHash: string;   // SHA-256 do refresh token
  expiresAt: number;          // epoch ms
  createdAt: string;
  userAgent?: string;
  ip?: string;
  revoked?: boolean;

  twoFA?: {
    enabled: boolean;            // estado do usuário
    challengeId?: string;        // id de desafio em aberto
    otpHash?: string;            // hash do OTP gerado
    otpExpiresAt?: number;       // validade do OTP (epoch ms)
  };
};

export const db: { users: User[]; sessions: Session[] } = {
  users: [],
  sessions: []
};

export async function seed() {
  if (db.users.length === 0) {
    db.users = await makeUsers(30);

    // Admin de teste com senha conhecida
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin!234";
    const admin: User = {
      id: crypto.randomUUID(),
      name: "Admin Anagaming",
      email: "admin@anagaming.com.br",
      role: "admin",
      createdAt: new Date().toISOString(),
      passwordHash: await hashPassword(adminPassword)
    };

    // Usuário comum de teste
    const user: User = {
      id: crypto.randomUUID(),
      name: "User Demo",
      email: "user@anagaming.com",
      role: "user",
      createdAt: new Date().toISOString(),
      passwordHash: await hashPassword("User!234")
    };

    db.sessions = []; // limpa
    admin.isDisabled = false;
    
    (admin as any).twoFAEnabled = true;    // 👈 adiciona flag de 2FA no usuário
    (user  as any).twoFAEnabled = false;

    db.users.unshift(admin, user);
  }
}
