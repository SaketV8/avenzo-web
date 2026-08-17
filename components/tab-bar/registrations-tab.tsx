"use client";

import { useQuery } from "@tanstack/react-query";
import { eventRegistrationsQueryOptions } from "@/lib/query/event-query-option";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Mail, Phone, Ticket } from "lucide-react";

interface RegistrationsTabProps {
  eventId: string;
}

const statusVariantMap: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  REGISTERED: "default",
  WAITLISTED: "secondary",
  CANCELLED: "destructive",
  CHECKED_IN: "outline",
};

const RegistrationsTab = ({ eventId }: RegistrationsTabProps) => {
  const { data, isLoading, error } = useQuery(
    eventRegistrationsQueryOptions(eventId),
  );

  if (isLoading) {
    return (
      <Card className="w-full min-w-0 border-border">
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>

        <CardContent className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (error) {
    console.log("error 🙌 " + error)
    return (
      <Card className="w-full min-w-0 border-destructive/50 bg-destructive/10">
        <CardContent className="p-6 text-center text-destructive">
          Failed to load registrations. Please try again.
          {JSON.stringify(error)}
        </CardContent>
      </Card>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card className="w-full min-w-0 border-border">
        <CardContent className="p-8 text-center text-muted-foreground">
          No registrations found for this event.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full min-w-0 border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold text-foreground">
          Registrations
        </CardTitle>

        <Badge variant="secondary" className="text-muted-foreground">
          {data.length} total
        </Badge>
      </CardHeader>

      <CardContent className="min-w-0 p-0">
        {/* Only the table can scroll horizontally */}
        <div className="w-full min-w-0 overflow-x-auto p-4">
          <Table className="min-w-250">
            <TableCaption className="text-muted-foreground">
              A list of all registrations for this event.
            </TableCaption>

            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-15">#</TableHead>
                <TableHead>Attendee</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Ticket</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead className="text-right">Registered</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {data.map((reg, idx) => (
                <TableRow key={reg.id} className="group">
                  <TableCell className="font-medium text-muted-foreground">
                    {idx + 1}
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9 shrink-0 border border-border">
                        <AvatarImage
                          src={reg.userProfilePicture}
                          alt={reg.userName}
                        />

                        <AvatarFallback className="bg-muted text-xs text-muted-foreground">
                          {reg.userName
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()
                            .slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex min-w-0 flex-col">
                        <span className="font-medium text-foreground">
                          {reg.userName}
                        </span>

                        <span className="text-xs text-muted-foreground">
                          ID: {reg.userId}
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge
                      variant={statusVariantMap[reg.status] ?? "secondary"}
                    >
                      {reg.status}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-1.5 text-sm text-foreground">
                      <Ticket className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      <span className="whitespace-nowrap">
                        {reg.ticketNumber}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col gap-1 text-sm">
                      <div className="flex items-center gap-1.5 text-foreground">
                        <Mail className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />

                        <span className="max-w-40 truncate">
                          {reg.userEmail}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Phone className="h-3.5 w-3.5 shrink-0" />

                        <span className="whitespace-nowrap">
                          {reg.userPhone}
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5 text-sm text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5 shrink-0" />

                      <span className="whitespace-nowrap">
                        {new Date(reg.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};

export default RegistrationsTab;
