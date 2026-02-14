import { Activity, Bot, CheckCircle2, PlayCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Props {
  activeAgents: number;
  runningSessions: number;
  totalTasks: number;
  completedTasks: number;
}

export function OverviewCards({ activeAgents, runningSessions, totalTasks, completedTasks }: Props) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm">Active Agents</CardTitle>
          <Bot className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent className="text-3xl font-bold">{activeAgents}</CardContent>
      </Card>
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm">Running Sessions</CardTitle>
          <PlayCircle className="h-4 w-4 text-accent" />
        </CardHeader>
        <CardContent className="text-3xl font-bold">{runningSessions}</CardContent>
      </Card>
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm">Total Tasks</CardTitle>
          <Activity className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent className="text-3xl font-bold">{totalTasks}</CardContent>
      </Card>
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm">Completed Tasks</CardTitle>
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
        </CardHeader>
        <CardContent className="text-3xl font-bold">{completedTasks}</CardContent>
      </Card>
    </div>
  );
}
