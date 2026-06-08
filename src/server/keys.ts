"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { requireUser, assertProjectOwner } from "@/lib/session";
import { generateRawKey, hashKey, maskKey } from "@/lib/apiKeys";
import type { GeneratedApiKey } from "@/lib/types";

export async function generateApiKey(
  projectId: string
): Promise<GeneratedApiKey> {
  const user = await requireUser();
  await assertProjectOwner(projectId, user.id);

  const project = await prisma.project.findUniqueOrThrow({
    where: { id: projectId },
    select: { environment: true },
  });

  const rawKey = generateRawKey(project.environment);
  const created = await prisma.apiKey.create({
    data: {
      projectId,
      keyHash: hashKey(rawKey),
      maskedKey: maskKey(rawKey),
    },
    select: { id: true, maskedKey: true },
  });

  revalidatePath("/dashboard/settings");

  return { id: created.id, rawKey, maskedKey: created.maskedKey };
}

export async function revokeApiKey(keyId: string): Promise<void> {
  const user = await requireUser();

  const key = await prisma.apiKey.findUnique({
    where: { id: keyId },
    select: { projectId: true },
  });
  if (!key) throw new Error("API key not found.");

  await assertProjectOwner(key.projectId, user.id);

  await prisma.apiKey.update({
    where: { id: keyId },
    data: { isActive: false },
  });

  revalidatePath("/dashboard/settings");
}
