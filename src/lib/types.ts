import type { Environment } from "@prisma/client";

export type TimeseriesPoint = {
  date: string;
  human: number;
  bot: number;
};

export type ProjectStats = {
  totalRequests: number;
  humanCount: number;
  botCount: number;
  sybilBlockRate: number;
  timeseries: TimeseriesPoint[];
};

export type RecentVerification = {
  id: string;
  timestamp: string;
  walletAddress: string;
  isHuman: boolean;
  riskScore: number;
  flagReason: string | null;
};

export type SerializableApiKey = {
  id: string;
  maskedKey: string;
  isActive: boolean;
  createdAt: string;
  lastUsedAt: string | null;
};

export type ProjectWithKeys = {
  id: string;
  name: string;
  environment: Environment;
  apiKeys: SerializableApiKey[];
};

export type GeneratedApiKey = {
  id: string;
  rawKey: string;
  maskedKey: string;
};
