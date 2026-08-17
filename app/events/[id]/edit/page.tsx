"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  eventDetailQueryOptions,
  useUpdateEvent,
} from "@/lib/query/event-query-option";
import { EventForm } from "@/components/event-form";
import { CreateEventInput } from "@/lib/schema/event-schema";
import Container from "@/components/layout/Container";
import Section from "@/components/layout/Section";
import { useRequireAuth } from "@/lib/auth/create-auth-client";

// RFC 3339: 2017-07-21T17:32:28Z → datetime-local: 2017-07-21T17:32
const toDatetimeLocal = (rfc3339: string) => rfc3339.slice(0, 16);

export default function EditEventPage() {
  const params = useParams();
  const eventId = params.id as string;

  const { isPending: sessionPending } = useRequireAuth({
    redirectTo: (pathname) =>
      `/auth/login?from=${encodeURIComponent(pathname)}`,
  });

  const { data: event, isLoading } = useQuery(eventDetailQueryOptions(eventId));
  const updateEvent = useUpdateEvent(eventId);

  if (isLoading || sessionPending) {
    return (
      <div className="container mx-auto py-8">
        <p>Loading event...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container mx-auto py-8">
        <p>Event not found.</p>
      </div>
    );
  }

  const defaultValues: CreateEventInput = {
    title: event.title,
    description: event.description,
    venue: event.venue,
    city: event.city,
    mapLink: event.mapLink,
    capacity: event.capacity,
    categoryId: event.categoryId,
    startTime: toDatetimeLocal(event.startTime),
    endTime: toDatetimeLocal(event.endTime),
    registrationDeadline: toDatetimeLocal(event.registrationDeadline),
    status: event.status as CreateEventInput["status"],
    bannerImage: event.bannerImage || "",
  };

  return (
    <Section>
      <Container className="border-left-right">
        <div className="flex min-h-svh w-full justify-center p-6 pt-24">
          <div className="w-full max-w-2xl">
            <EventForm
              key={event.id} // remount with fresh defaultValues once loaded
              defaultValues={defaultValues}
              onSubmit={(data) => updateEvent.mutate(data)}
              submitLabel={
                updateEvent.isPending ? "Updating..." : "Update Event"
              }
              isPending={updateEvent.isPending}
              title="Edit Event"
              description="Update the event details below."
            />
          </div>
        </div>
      </Container>
    </Section>
  );
}
