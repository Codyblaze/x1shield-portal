import { PrismaClient, type Prisma } from "@prisma/client";
import crypto from "node:crypto";

const prisma = new PrismaClient();

const BOT_FLAGS = [
  "datacenter_ip",
  "webgl_spoof",
  "ip_rotation",
  "low_account_age",
  "funding_cluster",
];

const randomWallet = () =>
  "0x" + crypto.randomBytes(20).toString("hex");

const pick = <T>(items: T[]): T =>
  items[Math.floor(Math.random() * items.length)];

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "founder@x1shield.dev" },
    update: {},
    create: {
      email: "founder@x1shield.dev",
      name: "X1 Shield Demo",
    },
  });

  const project = await prisma.project.upsert({
    where: { id: "seed-project-nubica" },
    update: {},
    create: {
      id: "seed-project-nubica",
      name: "Nubica Mint Guard",
      environment: "TESTNET",
      userId: user.id,
    },
  });

  const rawKey = `x1_sk_test_${crypto.randomBytes(24).toString("base64url")}`;
  const keyHash = crypto.createHash("sha256").update(rawKey).digest("hex");
  await prisma.apiKey.upsert({
    where: { keyHash },
    update: {},
    create: {
      projectId: project.id,
      keyHash,
      maskedKey: `x1_sk_test_...${rawKey.slice(-4)}`,
      lastUsedAt: new Date(),
    },
  });

  await prisma.verificationLog.deleteMany({ where: { projectId: project.id } });

  const now = Date.now();
  const rows: Prisma.VerificationLogCreateManyInput[] = [];
  for (let i = 0; i < 600; i += 1) {
    const ageMs = Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000);
    const isHuman = Math.random() > 0.34;
    const riskScore = isHuman
      ? Math.floor(Math.random() * 40)
      : 60 + Math.floor(Math.random() * 40);
    rows.push({
      projectId: project.id,
      timestamp: new Date(now - ageMs),
      walletAddress: randomWallet(),
      isHuman,
      riskScore,
      flagReason: isHuman ? null : pick(BOT_FLAGS),
    });
  }

  await prisma.verificationLog.createMany({ data: rows });

  console.log(`Seeded project ${project.id} with ${rows.length} logs.`);
  console.log(`Demo raw key (dev only): ${rawKey}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
