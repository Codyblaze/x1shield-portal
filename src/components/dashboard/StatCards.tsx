import { Activity, Bot, ShieldCheck, Users } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ProjectStats } from "@/lib/types";

const numberFormat = new Intl.NumberFormat("en-US");

type StatCardsProps = {
  stats: ProjectStats;
};

export function StatCards({ stats }: StatCardsProps) {
  const items = [
    {
      label: "Total Requests (30d)",
      value: numberFormat.format(stats.totalRequests),
      icon: Activity,
      accent: "text-primary",
    },
    {
      label: "Sybil Block Rate",
      value: `${stats.sybilBlockRate}%`,
      icon: ShieldCheck,
      accent: "text-primary",
    },
    {
      label: "Verified Humans",
      value: numberFormat.format(stats.humanCount),
      icon: Users,
      accent: "text-emerald-400",
    },
    {
      label: "Bots Blocked",
      value: numberFormat.format(stats.botCount),
      icon: Bot,
      accent: "text-red-400",
    },
  ] as const;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(({ label, value, icon: Icon, accent }) => (
        <Card key={label}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {label}
            </CardTitle>
            <Icon className={`size-4 ${accent}`} />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tracking-tight">{value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
