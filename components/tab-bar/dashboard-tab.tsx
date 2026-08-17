"use client";

import { useQuery } from "@tanstack/react-query";
import { eventDashboardQueryOptions } from "@/lib/query/event-query-option";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Users,
  Ticket,
  CalendarCheck,
  UserCog,
  HandHeart,
  Armchair,
  type LucideIcon,
} from "lucide-react";
import StatCard from "./stat-card";

interface DashBoardTabProps {
  eventId: string;
}



const DashBoardTab = ({ eventId }: DashBoardTabProps) => {
  const { data, isLoading, error } = useQuery(
    eventDashboardQueryOptions(eventId),
  );

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-24 rounded-xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card className="border-destructive/50 bg-destructive/10">
        <CardContent className="p-6 text-center text-destructive">
          Failed to load dashboard. Please try again.
        </CardContent>
      </Card>
    );
  }

  const attendanceRate =
    data.Registered > 0
      ? Math.round((data.Attended / data.Registered) * 100)
      : 0;

  return (
    <div className="space-y-4">
      {/* Main Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Capacity"
          value={data.capacity}
          icon={Armchair}
          variant="accent"
        />
        <StatCard label="Registered" value={data.Registered} icon={Ticket} />
        <StatCard
          label="Available Seats"
          value={data.availableSeats}
          icon={Users}
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Attended"
          value={data.Attended}
          icon={CalendarCheck}
          variant="muted"
        />
        <StatCard
          label="Organizers"
          value={data.Organizers}
          icon={UserCog}
          variant="muted"
        />
        <StatCard
          label="Volunteers"
          value={data.Volunteers}
          icon={HandHeart}
          variant="muted"
        />
      </div>

      {/* Attendance Rate */}
      <Card className="border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-foreground">
            Attendance Rate
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Progress value={attendanceRate} className="h-2.5" />
          <p className="text-right text-sm font-medium text-muted-foreground">
            {attendanceRate}%
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashBoardTab;
