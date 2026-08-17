"use client";

import Container from "@/components/layout/Container";
import Section from "@/components/layout/Section";
import { myEventRegistrations } from "@/lib/query/event-query-option";
import { useQuery } from "@tanstack/react-query";
import EventCard from "@/components/event-card";
import { useRequireAuth } from "@/lib/auth/create-auth-client";
import { useRouter } from "next/navigation";
import { Event } from "@/lib/schema/event-schema";

export default function Events() {
  // this will check for auth otherwise redirect to login
  const { isPending: sessionPending } = useRequireAuth({
    redirectTo: (pathname) =>
      `/auth/login?from=${encodeURIComponent(pathname)}`,
  });

  const { data: events, isPending, error } = useQuery(myEventRegistrations);

  const router = useRouter();

  const handleViewEvent = (event: Event) => {
    router.push(`/events/${event.id}`);
  };

  if (error) return "An error has occurred: " + error.message;
  return (
    <main>
      <Section>
        <Container className="relative border-left-right py-8 px-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {(isPending || sessionPending) && <p>Loading...</p>}

            {events?.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                buttonLable="View Events"
                buttonOnClick={() => handleViewEvent(event)}
              />
            ))}
          </div>
        </Container>
      </Section>
    </main>
  );
}
