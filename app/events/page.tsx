"use client";

import Container from "@/components/layout/Container";
import Section from "@/components/layout/Section";
import { eventsQueryOptions } from "@/lib/query/event-query-option";
import { useQuery } from "@tanstack/react-query";
import EventCard from "@/components/event-card";
import { Event } from "@/lib/schema/event-schema";
import { useRouter } from "next/navigation";

export default function Events() {
  const { data: events, isPending, error } = useQuery(eventsQueryOptions);

  const router = useRouter();
  
  if (error) return "An error has occurred: " + error.message;

  const handleViewEvent = (event: Event) => {
    router.push(`/events/${event.id}`);
  }
  return (
    <main>
      <Section>
        {/* <Container className="relative border-left-right pt-20 min-[570px]:pt-8 bg-rose-500 px-2"> */}
        <Container className="relative border-left-right py-8 px-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {isPending && <p>Loading...</p>}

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