import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SystemHealth } from "@/types";

function healthVariant(status: SystemHealth["status"]) {
  if (status === "healthy") return "success" as const;
  if (status === "degraded") return "warning" as const;
  return "danger" as const;
}

export function SystemHealthCard({ health }: { health: SystemHealth }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>System Health</CardTitle>
        <Badge variant={healthVariant(health.status)}>{health.status}</Badge>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex justify-between"><span>CPU</span><span>{health.cpu}%</span></div>
        <div className="flex justify-between"><span>Memory</span><span>{health.memory}%</span></div>
        <div className="flex justify-between"><span>Disk</span><span>{health.disk}%</span></div>
        <p className="text-xs text-muted-foreground">Updated {new Date(health.updatedAt).toLocaleString()}</p>
      </CardContent>
    </Card>
  );
}
