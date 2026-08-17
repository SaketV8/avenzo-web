"use client";

import { useParams } from "next/navigation";
import EventDetailPage from "@/components/event-details-page";
import Section from "@/components/layout/Section";
import Container from "@/components/layout/Container";

export default function EventPage() {
  const { id } = useParams();

  return (
    <Section>
      <Container className="relative border-left-right py-8 px-2">
        <EventDetailPage eventId={`${id}`} />
      </Container>
    </Section>
  );
}
