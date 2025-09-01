/** Simula Latência e Erros */
export const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));

export const maybeFail = (p = 0) => {
  if (Math.random() < p) {
    const err = new Error("Mocked failure") as Error & { statusCode?: number };
    err.statusCode = 500;
    throw err;
  }
};
