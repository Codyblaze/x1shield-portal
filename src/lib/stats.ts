import { prisma } from "@/lib/prisma";
import type { ProjectStats, RecentVerification, TimeseriesPoint } from "@/lib/types";

const WINDOW_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

const dayKey = (date: Date) => date.toISOString().slice(0, 10);

function emptyTimeseries(from: Date): Map<string, TimeseriesPoint> {
  const series = new Map<string, TimeseriesPoint>();
  for (let i = 0; i < WINDOW_DAYS; i += 1) {
    const date = dayKey(new Date(from.getTime() + i * DAY_MS));
    series.set(date, { date, human: 0, bot: 0 });
  }
  return series;
}

export async function getProjectStats(projectId: string): Promise<ProjectStats> {
  const from = new Date(Date.now() - WINDOW_DAYS * DAY_MS);

  const logs = await prisma.verificationLog.findMany({
    where: { projectId, timestamp: { gte: from } },
    select: { timestamp: true, isHuman: true },
  });

  const series = emptyTimeseries(from);
  let humanCount = 0;
  let botCount = 0;

  for (const log of logs) {
    if (log.isHuman) humanCount += 1;
    else botCount += 1;

    const bucket = series.get(dayKey(log.timestamp));
    if (bucket) {
      if (log.isHuman) bucket.human += 1;
      else bucket.bot += 1;
    }
  }

  const totalRequests = humanCount + botCount;
  const sybilBlockRate =
    totalRequests === 0 ? 0 : Math.round((botCount / totalRequests) * 1000) / 10;

  return {
    totalRequests,
    humanCount,
    botCount,
    sybilBlockRate,
    timeseries: [...series.values()],
  };
}

export async function getRecentVerifications(
  projectId: string,
  take = 10
): Promise<RecentVerification[]> {
  const logs = await prisma.verificationLog.findMany({
    where: { projectId },
    orderBy: { timestamp: "desc" },
    take,
    select: {
      id: true,
      timestamp: true,
      walletAddress: true,
      isHuman: true,
      riskScore: true,
      flagReason: true,
    },
  });

  return logs.map((log) => ({
    ...log,
    timestamp: log.timestamp.toISOString(),
  }));
}
