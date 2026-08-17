"use client";
import { EventForm } from "@/components/event-form";
import Container from "@/components/layout/Container";
import Section from "@/components/layout/Section";
import { useRequireAuth } from "@/lib/auth/create-auth-client";
import { useCreateEvent } from "@/lib/query/event-query-option";
import { CreateEventInput } from "@/lib/schema/event-schema";
import { useRouter } from "next/navigation";

export default function Page() {
  // this will check for auth otherwise redirect to login
  const { isPending: sessionPending } = useRequireAuth({
    redirectTo: (pathname) =>
      `/auth/login?from=${encodeURIComponent(pathname)}`,
  });

  const createEvent = useCreateEvent();

  const defaultValues: CreateEventInput = {
    title: "",
    description: "",
    venue: "",
    city: "",
    mapLink: "",
    capacity: 1,
    categoryId: 0,
    startTime: "",
    endTime: "",
    registrationDeadline: "",
    status: "DRAFT",
    bannerImage: "",
  };

  const router = useRouter();

  const handleSubmit = (data: any) => {
    createEvent.mutate(data);
    router.push(`/events`);
  };

  if (sessionPending) {
    return (
      <div className="container mx-auto py-8">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <>
      <Section>
        <Container>
          <div className="border-left-right flex min-h-svh w-full justify-center p-6 pt-24">
            <div className="w-full max-w-2xl">
              <EventForm
                defaultValues={defaultValues}
                onSubmit={(data) => handleSubmit(data)}
                submitLabel={
                  createEvent.isPending ? "Creating..." : "Create Event"
                }
                isPending={createEvent.isPending}
              />
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
