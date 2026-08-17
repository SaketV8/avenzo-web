"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth/create-auth-client";
import { useQuery } from "@tanstack/react-query";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CalendarDays,
  Clock,
  MapPin,
  User,
  ArrowLeft,
  Share2,
  ImageIcon,
  LogIn,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Users,
  Tag,
  Delete,
  PenBox,
  Trash2,
} from "lucide-react";

import { EventStatus } from "@/lib/schema/event-schema";
import {
  eventDetailQueryOptions,
  eventMembersQueryOptions,
  myRegistrationQueryOptions,
  useEventRegistration,
} from "@/lib/query/event-query-option";
import { formatDate, formatDateTime, formatTime } from "@/lib/utils";
import TicketCard from "@/components/ticket-card";

const statusStyles: Record<EventStatus, string> = {
  DRAFT: "bg-gray-100 text-gray-700",
  PUBLISHED: "bg-green-100 text-green-700",
  REGISTRATION_CLOSED: "bg-orange-100 text-orange-700",
  ONGOING: "bg-blue-100 text-blue-700",
  COMPLETED: "bg-gray-100 text-gray-700",
  CANCELLED: "bg-red-100 text-red-700",
};

export default function EventDetailPage({ eventId }: { eventId: string }) {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [showDeleteEventDialog, setShowDeleteEventDialog] = useState(false);

  const {
    data: event,
    isPending: eventLoading,
    error: eventError,
  } = useQuery(eventDetailQueryOptions(eventId));

  const { data: regStatus, isPending: regLoading } = useQuery({
    ...myRegistrationQueryOptions(eventId),
    enabled: !!session,
  });

  const { data: members } = useQuery({
    ...eventMembersQueryOptions(eventId),
    enabled: !!session, // only fetch when logged in
  });

  const isOwner = members?.some(
    (m) => m.userId === session?.id && m.eventMemberRole === "OWNER",
  );

  const { register, deregister, cancelEvent } = useEventRegistration(eventId);

  const handleRegisterClick = () => {
    if (!session) {
      setShowLoginDialog(true);
      return;
    }
    register.mutate();
  };

  const handleDeleteEventClick = () => {
    setShowDeleteEventDialog(true);
  }

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: event?.title, url });
    } else {
      await navigator.clipboard.writeText(url);
    }
  };

  if (eventLoading) {
    return (
      <div className="animate-pulse space-y-8">
        <div className="h-8 w-32 bg-muted rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="h-100 bg-muted rounded-2xl" />
          <div className="space-y-4">
            <div className="h-10 w-3/4 bg-muted rounded" />
            <div className="h-4 w-1/2 bg-muted rounded" />
            <div className="h-32 bg-muted rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (eventError || !event) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
        <h2 className="text-2xl font-bold">Event not found</h2>
        <p className="text-muted-foreground">
          The event you&apos;re looking for doesn&apos;t exist.
        </p>
        <Button onClick={() => router.push("/events")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Events
        </Button>
      </div>
    );
  }

  const hasRegistration = regStatus?.registered ?? false;
  const isWaitlisted = regStatus?.status === "WAITLISTED";

  const isEventClosed =
    event.status === "COMPLETED" ||
    event.status === "CANCELLED" ||
    event.status === "REGISTRATION_CLOSED";

  const isDeadlinePassed = new Date(event.registrationDeadline) < new Date();
  const isFull = event.availableSeats <= 0;

  const hasImage = event.bannerImage && event.bannerImage.trim().length > 0;

  return (
    <div>
      {/* Back Button */}
      <div className="mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/events")}
          className="gap-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Events
        </Button>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* ── LEFT COLUMN ── */}
        <div className="space-y-8">
          {/* Hero Image — placeholder shown intentionally for now */}
          <div className="relative w-full overflow-hidden rounded-2xl">
            {/* <div className="w-full h-75 lg:h-105 bg-muted flex flex-col items-center justify-center">
              <ImageIcon className="w-20 h-20 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground font-medium">
                No image available
              </p>
            </div> */}

            {hasImage ? (
              <img
                src={event.bannerImage}
                alt={event.title}
                className="w-full h-75 lg:h-105 object-cover"
              />
            ) : (
              <div className="w-full h-75 lg:h-105 bg-muted flex flex-col items-center justify-center">
                <ImageIcon className="w-20 h-20 text-muted-foreground/30 mb-4" />
                <p className="text-muted-foreground font-medium">
                  No image available
                </p>
              </div>
            )}
            <Badge
              className={`absolute top-4 left-4 ${
                statusStyles[event.status] || "bg-yellow-100 text-yellow-700"
              }`}
            >
              {event.status.replace("_", " ")}
            </Badge>
            <Badge variant="secondary" className="absolute top-4 right-4 gap-1">
              <Tag className="w-3 h-3" />
              {event.categoryName}
            </Badge>
          </div>

          {/* Hosted By */}
          <Card className="bg-muted/50 border-dashed">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <User className="w-7 h-7 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Hosted by</p>
                <p className="font-semibold text-lg">Avenzo Platform</p>
              </div>
            </CardContent>
          </Card>
        </div>
        {/* ── RIGHT COLUMN ── */}
        <div className="space-y-6">
          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-bold leading-tight">
            {event.title}
          </h1>

          {/* Date & Time */}
          <div className="space-y-3">
            <div className="flex items-start gap-3 text-sm md:text-base">
              <CalendarDays className="w-5 h-5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">Date</p>
                <p className="text-muted-foreground">
                  {formatDate(event.startTime)}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm md:text-base">
              <Clock className="w-5 h-5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">Time</p>
                <p className="text-muted-foreground">
                  {formatTime(event.startTime)} - {formatTime(event.endTime)}
                </p>
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="flex items-start gap-3 text-sm md:text-base">
            <MapPin className="w-5 h-5 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="font-medium">Location</p>
              <p className="text-muted-foreground">
                {event.venue}, {event.city}
              </p>
            </div>
          </div>

          {/* Seats */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="w-4 h-4" />
            <span>
              {event.availableSeats} of {event.capacity} seats available
            </span>
          </div>

          <Separator />

          {/* Registration Card */}
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-6 space-y-4">
              {/* Conditional status text */}
              {isWaitlisted ? (
                <p className="text-sm text-orange-700 font-medium">
                  You are on the waitlist.
                </p>
              ) : hasRegistration ? (
                <p className="text-sm text-green-700 font-medium">
                  You are registered for this event.
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Welcome! To join the event, please register below.
                </p>
              )}

              {!isDeadlinePassed && !hasRegistration && (
                <p className="text-xs text-muted-foreground">
                  Registration closes on{" "}
                  {formatDateTime(event.registrationDeadline)}
                </p>
              )}

              {/* Mutation error */}
              {(register.isError || deregister.isError) && (
                <p className="text-xs text-red-600">
                  Something went wrong. Please try again.
                </p>
              )}

              {/* {sessionPending || regLoading ? ( */}
              {sessionPending ? (
                <Button disabled className="w-full gap-2" variant="secondary">
                  <span className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
                  Checking...
                </Button>
              ) : isEventClosed ? (
                <Button disabled className="w-full gap-2" variant="secondary">
                  <XCircle className="w-4 h-4" />
                  Event Closed
                </Button>
              ) : isWaitlisted ? (
                <Button
                  onClick={() => deregister.mutate()}
                  disabled={deregister.isPending}
                  variant="outline"
                  className="w-full gap-2 border-orange-200 text-orange-700 hover:bg-orange-50 hover:text-orange-800"
                >
                  <XCircle className="w-4 h-4" />
                  {deregister.isPending ? "Leaving..." : "Leave Waitlist"}
                </Button>
              ) : hasRegistration ? (
                <Button
                  onClick={() => deregister.mutate()}
                  disabled={deregister.isPending}
                  variant="outline"
                  className="w-full gap-2 border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                >
                  <XCircle className="w-4 h-4" />
                  {deregister.isPending
                    ? "Cancelling..."
                    : "Cancel Registration"}
                </Button>
              ) : isDeadlinePassed ? (
                <Button disabled className="w-full gap-2" variant="secondary">
                  <XCircle className="w-4 h-4" />
                  Registration Closed
                </Button>
              ) : isFull ? (
                <Button disabled className="w-full gap-2" variant="secondary">
                  <Users className="w-4 h-4" />
                  Sold Out
                </Button>
              ) : (
                <Button
                  onClick={handleRegisterClick}
                  disabled={register.isPending}
                  className="w-full gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {register.isPending ? "Registering..." : "Register for Event"}
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Ticker Card with QR Code */}
          {hasRegistration && regStatus?.ticketNumber && (
            <TicketCard ticketNumber={regStatus.ticketNumber} />
          )}

          {/* Description */}
          <div>
            <h2 className="text-xl font-semibold mb-3">About This Event</h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
              {event.description}
            </p>
          </div>

          {/* Map Link */}
          {event.mapLink && (
            <div className="pt-2">
              <a
                href={event.mapLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
              >
                <MapPin className="w-4 h-4" />
                View on Google Maps
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}

          {/* Share */}
          <div className="pt-4">
            <Button variant="outline" onClick={handleShare} className="gap-2">
              <Share2 className="w-4 h-4" />
              Share Event
            </Button>
          </div>
        </div>
        {/* Owner Actions */}
        {/* // <Card className="mt-8 border-dashed"> */}
        {/* <CardContent className="p-6 flex items-center justify-between gap-4"> */}
        {isOwner && (
          // <Card className="bg-primary/5 border-primary/20">
          // <Card className="bg-destructive/5 border-destructive/20">
          //   <CardContent className="p-6 space-y-4">
          //     <div>
          //       <p className="font-semibold text-sm">Danger Zone</p>
          //       <p className="text-sm text-muted-foreground">
          //         Be careful!! Your action may have serious consequences.
          //       </p>
          //     </div>
          //     <Button
          //       className="w-full gap-2"
          //       variant="default"
          //       onClick={() => router.push(`/events/${eventId}/edit`)}
          //     >
          //       <PenBox /> Edit Event
          //     </Button>
          //     <Button
          //       className="w-full gap-2 hover:bg-destructive hover:text-secondary"
          //       // variant="destructive"
          //       variant="outline"
          //       onClick={() => {
          //         // trigger your delete mutation / confirmation dialog here
          //         cancelEvent.mutate();
          //       }}
          //     >
          //       <Trash2 /> Delete Event
          //     </Button>
          //     {/* </div> */}
          //   </CardContent>
          // </Card>

          <Card className="bg-destructive/5 dark:bg-destructive/10 border-destructive/20">
            <CardContent className="p-6 space-y-4">
              <div>
                <p className="font-semibold text-sm">Danger Zone</p>
                <p className="text-sm text-muted-foreground">
                  Be careful!! Your action may have serious consequences.
                </p>
              </div>
              <Button
                className="w-full gap-2"
                variant="default"
                onClick={() => router.push(`/events/${eventId}/edit`)}
              >
                <PenBox /> Edit Event
              </Button>
              <Button
                className="w-full gap-2 border-destructive/50 text-destructive hover:bg-destructive hover:!text-white"
                variant="outline"
                onClick={() => {
                  // setShowDeleteEventDialog(true);
                  handleDeleteEventClick();
                }}
              >
                <Trash2 /> Delete Event
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Login Dialog */}
      <Dialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Login Required</DialogTitle>
            <DialogDescription>
              login to register for this event
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            <p className="text-sm text-muted-foreground text-center">
              You need to be logged in to register for this event.
            </p>
            <Button
              onClick={() => {
                setShowLoginDialog(false);
                router.push(`/auth/login?from=/events/${eventId}`);
              }}
              className="w-full gap-2"
            >
              <LogIn className="w-4 h-4" />
              Go to Login
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Event Dialog */}
      <Dialog open={showDeleteEventDialog} onOpenChange={setShowDeleteEventDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Event</DialogTitle>
            <DialogDescription>
              Are you sure to delete this event
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            <p className="text-sm text-muted-foreground text-center">
              Deleted Event cannot be recovered back
            </p>
            <Button
              onClick={() => {
                setShowLoginDialog(false);
                cancelEvent.mutate();
                router.push(`/`);
              }}
              className="w-full gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Delete Event
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
