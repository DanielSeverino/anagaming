import { type FastifyInstance } from "fastify";
import { db } from "../db.js";
import { delay, maybeFail } from "../utils/sim.js";
import { requireAuth } from "../security/requireAuth.js";

export async function usersRoutes(app: FastifyInstance) {
  // Exemplo: proteger TODAS as rotas deste group com Bearer
  app.addHook("preHandler", requireAuth as any);

  app.get("/", async (request, reply) => {
    await delay(Number(process.env.MOCK_DELAY_MS) || 200);
    if (process.env.MOCK_FAIL_PCT) maybeFail(Number(process.env.MOCK_FAIL_PCT));

    const { search = "", page = 1, pageSize = 10 } = (request.query || {}) as {
      search?: string; page?: number; pageSize?: number;
    };

    const s = String(search).toLowerCase();
    let data = db.users;

    if (s) {
      data = data.filter(u => u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s));
    }

    // Nunca exponha passwordHash
    const safe = (u: any) => {
      const { passwordHash, ...rest } = u;
      return rest;
    };

    const p = Math.max(1, Number(page));
    const ps = Math.max(1, Number(pageSize));
    const start = (p - 1) * ps;
    const end = start + ps;

    const pageData = data.slice(start, end).map(safe);
    return { data: pageData, total: data.length, page: p, pageSize: ps };
  });

  // ... mantenha GET/:id, POST, PUT, DELETE como já tinha,
  // sempre filtrando passwordHash ao responder
}
