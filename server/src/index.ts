import Fastify from "fastify";
import helmet from "@fastify/helmet";
import cors from "@fastify/cors";
import cookie from "@fastify/cookie";
import { seed } from "./db.js";
import { usersRoutes } from "./routes/users.js";
import { authRoutes } from "./routes/auth.js";

const PORT = Number(process.env.PORT || 4000);
const API_PREFIX = process.env.API_PREFIX || "/api";

const app = Fastify({ logger: true });

await app.register(helmet);
await app.register(cors, { origin: true, credentials: true }); // credenciais p/ cookie
await app.register(cookie, { hook: "onRequest" });

// Rotas
app.register(async (r) => {
  r.register(authRoutes, { prefix: "/auth" });
  r.register(usersRoutes, { prefix: "/users" });
}, { prefix: API_PREFIX });

app.get("/", async () => ({ ok: true, service: "mock-server" }));

await seed();

await app.listen({ port: PORT, host: "0.0.0.0" });
app.log.info(`Mock API on http://localhost:${PORT}${API_PREFIX}`);
