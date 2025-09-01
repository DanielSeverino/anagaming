import { SignJWT, jwtVerify, type JWTPayload } from "jose";

const alg = "HS256";
const secret = new TextEncoder().encode(process.env.JWT_SECRET || "dev-change-me");

export async function signAccessToken(payload: JWTPayload, expiresIn = process.env.ACCESS_TOKEN_TTL || "15m") {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secret);
}

export async function verifyAccessToken<T extends JWTPayload = JWTPayload>(token: string) {
  const { payload } = await jwtVerify(token, secret, { algorithms: [alg] });
  return payload as T;
}
