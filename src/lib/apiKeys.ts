import crypto from "node:crypto";
import type { Environment } from "@prisma/client";

const KEY_BYTES = 24;

const segmentFor = (environment: Environment) =>
  environment === "MAINNET" ? "live" : "test";

export function generateRawKey(environment: Environment): string {
  const secret = crypto.randomBytes(KEY_BYTES).toString("base64url");
  return `x1_sk_${segmentFor(environment)}_${secret}`;
}

// SHA-256, not bcrypt: API keys are high-entropy secrets, so a deterministic
// digest is safe and lets the gateway authenticate an inbound key via a single
// indexed keyHash lookup. bcrypt's per-row salt would make that lookup O(n).
export function hashKey(rawKey: string): string {
  return crypto.createHash("sha256").update(rawKey).digest("hex");
}

export function maskKey(rawKey: string): string {
  const lastSegment = rawKey.split("_").slice(0, 3).join("_");
  return `${lastSegment}_...${rawKey.slice(-4)}`;
}
