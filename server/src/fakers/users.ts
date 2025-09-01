let fakerModule: typeof import("@faker-js/faker").faker | null = null;
const isDev = process.env.NODE_ENV !== "production";

async function getFaker() {
  if (!fakerModule && isDev) {
    const m = await import("@faker-js/faker");
    fakerModule = m.faker;
    fakerModule.seed(Number(process.env.FAKER_SEED) || 42);
  }
  return fakerModule;
}

export type User = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  createdAt: string;
  passwordHash?: string;     // segredo (NÃO devolver em responses)
  isDisabled?: boolean;
};

export async function makeUsers(n = 40): Promise<User[]> {
  const faker = await getFaker();
  if (!faker) return [];
  return Array.from({ length: n }).map(() => ({
    id: crypto.randomUUID(),
    name: faker.person.fullName(),
    email: faker.internet.email().toLowerCase(),
    role: Math.random() < 0.2 ? "admin" : "user",
    createdAt: new Date().toISOString()
  }));
}
