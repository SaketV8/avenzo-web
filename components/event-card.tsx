"use client";

import {
  Card,
  CardAction,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarDays, MapPin, ImageIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";

interface EventCardProps {
  event: {
    id: number;
    title: string;
    description: string;
    bannerImage?: string;
    city: string;
    venue?: string;
    startTime: string;
    status: string;
  };
  onClick?: (e: React.MouseEvent) => void;

  buttonLable: string;
  buttonOnClick: () => void;

  showStatus?: boolean;
}

export default function EventCard({
  event,
  onClick,
  buttonLable,
  buttonOnClick,
  showStatus = false,
}: EventCardProps) {
  // const router = useRouter();

  const handleViewEvent = (e: React.MouseEvent) => {
    e.stopPropagation();
    buttonOnClick();
    // router.push(`/events/${event.id}`);
  };

  const statusStyles: Record<string, string> = {
    PUBLISHED: "bg-green-100 text-green-700 hover:bg-green-100",
    ONGOING: "bg-blue-100 text-blue-700 hover:bg-blue-100",
    COMPLETED: "bg-gray-100 text-gray-700 hover:bg-gray-100",
    CANCELLED: "bg-red-100 text-red-700 hover:bg-red-100",
  };

  const formattedDateTime = new Date(event.startTime).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  return (
    <Card
      onClick={onClick}
      className="relative mx-auto w-full max-w-sm overflow-hidden cursor-pointer transition-shadow hover:shadow-lg pt-0"
    >
      {/* Image or Placeholder */}
      {event.bannerImage ? (
        <>
          <div className="absolute inset-0 z-30 aspect-video bg-black/35" />
          <img
            src={event.bannerImage}
            alt={event.title}
            // className="relative z-20 aspect-video w-full object-cover brightness-60 grayscale dark:brightness-40"
            className="relative z-20 aspect-video w-full object-cover"
          />
        </>
      ) : (
        <div className="relative z-20 aspect-video w-full bg-muted flex items-center justify-center">
          <ImageIcon className="w-12 h-12 text-muted-foreground/40" />
        </div>
      )}

      {showStatus && (
        <Badge
          variant="secondary"
          className={`absolute top-3 left-3 z-40 ${
            statusStyles[event.status] || "bg-yellow-100 text-yellow-700"
          }`}
        >
          {event.status.replace("_", " ")}
        </Badge>
      )}

      <CardHeader>
        {/* <CardAction>
          <Badge
            variant="secondary"
            className={statusStyles[event.status] || "bg-yellow-100 text-yellow-700"}
          >
            {event.status.replace("_", " ")}
          </Badge>
        </CardAction> */}
        <CardTitle className="line-clamp-1 text-sm">{event.title}</CardTitle>
      </CardHeader>

      <div className="px-4 pb-4 space-y-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays className="w-4 h-4 shrink-0" />
          <span>{formattedDateTime}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="w-4 h-4 shrink-0" />
          <span className="line-clamp-1">
            {event.venue ? `${event.venue}, ${event.city}` : event.city}
          </span>
        </div>
      </div>

      <CardFooter>
        <Button className="w-full" onClick={handleViewEvent}>
          {/* View Event */}
          {buttonLable || "View Events"}
        </Button>
      </CardFooter>
    </Card>
  );
}
