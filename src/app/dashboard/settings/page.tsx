import { ApiKeyManager } from "@/components/settings/ApiKeyManager";
import { requireUser, getActiveProject } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import type { ProjectWithKeys } from "@/lib/types";

export default async function SettingsPage() {
  const user = await requireUser();
  await getActiveProject(user.id);

  const projects = await prisma.project.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      environment: true,
      apiKeys: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          maskedKey: true,
          isActive: true,
          createdAt: true,
          lastUsedAt: true,
        },
      },
    },
  });

  const serializable: ProjectWithKeys[] = projects.map((project) => ({
    id: project.id,
    name: project.name,
    environment: project.environment,
    apiKeys: project.apiKeys.map((key) => ({
      id: key.id,
      maskedKey: key.maskedKey,
      isActive: key.isActive,
      createdAt: key.createdAt.toISOString(),
      lastUsedAt: key.lastUsedAt ? key.lastUsedAt.toISOString() : null,
    })),
  }));

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your projects and API keys.
        </p>
      </header>

      <ApiKeyManager projects={serializable} />
    </div>
  );
}
