import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatCards } from "@/components/dashboard/StatCards";
import { VolumeChart } from "@/components/dashboard/VolumeChart";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { requireUser, getActiveProject } from "@/lib/session";
import { getProjectStats, getRecentVerifications } from "@/lib/stats";

export default async function DashboardPage() {
  const user = await requireUser();
  const project = await getActiveProject(user.id);

  const [stats, recent] = await Promise.all([
    getProjectStats(project.id),
    getRecentVerifications(project.id),
  ]);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{project.name}</h1>
          <p className="text-sm text-muted-foreground">
            Sybil-defense analytics for the last 30 days.
          </p>
        </div>
        <Badge variant="secondary">{project.environment}</Badge>
      </header>

      <StatCards stats={stats} />

      <Card>
        <CardHeader>
          <CardTitle>Verification Volume</CardTitle>
          <CardDescription>Humans cleared vs bots blocked per day.</CardDescription>
        </CardHeader>
        <CardContent>
          <VolumeChart data={stats.timeseries} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest verification decisions.</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <RecentActivity rows={recent} />
        </CardContent>
      </Card>
    </div>
  );
}
