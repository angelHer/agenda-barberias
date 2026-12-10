import "server-only";
import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { env } from "@/lib/env";

/** 32 random bytes, URL-safe. */
export function tokenAleatorio(): string {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** OTP hashes are keyed with the session secret so a DB leak can't brute-force 6 digits offline. */
export function hashCodigo(codigo: string, telefono: string): string {
  return createHmac("sha256", env().SESSION_SECRET).update(`${telefono}:${codigo}`).digest("hex");
}

export function codigoOtp(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function igualesSeguro(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}
