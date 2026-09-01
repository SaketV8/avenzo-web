"use client";

import EventCard from "@/components/event-card";
import Container from "@/components/layout/Container";
import Section from "@/components/layout/Section";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  useRequireAuth,
  useSession,
  useSignIn,
  useSignOut,
} from "@/lib/auth/create-auth-client";
import { eventsQueryOptions } from "@/lib/query/event-query-option";
import { Event } from "@/lib/schema/event-schema";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarDays, Sparkles, MapPin } from "lucide-react";

export default function Home() {
  // const {
  //   data: session,
  //   isPending: sessionPending,
  //   error: sessionError,
  // } = useRequireAuth({
  //   redirectTo: (pathname) =>
  //     `/auth/login?from=${encodeURIComponent(pathname)}`,
  // });

  const { data: events, isPending, error } = useQuery(eventsQueryOptions);
  const router = useRouter();

  if (error) return "An error has occurred: " + error.message;

  const handleViewEvent = (event: Event) => {
    router.push(`/events/${event.id}`);
  };

  const featuredEvents = events?.slice(0, 4);

  return (
    <main className="flex flex-col">
      {/* Hero */}
      <Section className="bg-muted/30 border-b border-border">
        {/* <Container className="relative border-left-right pt-20 min-[570px]:pt-8"> */}
        <Container className="relative border-left-right py-16 px-2 sm:py-24">
          <div className="flex flex-col items-center text-center space-y-6 max-w-3xl mx-auto">
            <Badge
              variant="secondary"
              className="rounded-full px-4 py-1.5 text-sm font-medium"
            >
              <Sparkles className="h-3.5 w-3.5 mr-1.5" />
              Discover Amazing Events
            </Badge>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
              Find your next <span className="text-primary">unforgettable</span>{" "}
              experience
            </h1>

            <p className="text-lg text-muted-foreground max-w-xl leading-relaxed">
              From tech meetups to music festivals, discover events that match
              your passion and connect with people who share them.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                href="/events"
                className={cn(buttonVariants({ size: "lg" }), "gap-2")}
              >
                Browse Events
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/events/create"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "gap-2",
                )}
              >
                <CalendarDays className="h-4 w-4" />
                Create Event
              </Link>
            </div>

            <div className="flex items-center gap-6 pt-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>City-wide coverage</span>
              </div>
              <Separator orientation="vertical" className="h-4" />
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4" />
                <span>Real-time updates</span>
              </div>
              <Separator
                orientation="vertical"
                className="h-4 hidden sm:block"
              />
              <div className="hidden sm:flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                <span>Curated experiences</span>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* Featured Events */}
      <Section>
        <Container className="relative border-left-right py-12 px-2 sm:py-16">
          <div className="flex items-center justify-between mb-8">
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Featured Events
              </h2>
              <p className="text-muted-foreground">
                Hand-picked experiences happening soon
              </p>
            </div>
            <Link
              href="/events"
              className={cn(
                buttonVariants({ variant: "ghost" }),
                "hidden sm:flex gap-1.5",
              )}
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isPending ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="h-80 rounded-xl bg-muted animate-pulse"
                />
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {featuredEvents?.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    buttonLable="View Event"
                    buttonOnClick={() => handleViewEvent(event)}
                  />
                ))}
              </div>

              <div className="mt-8 flex justify-center sm:hidden">
                <Link
                  href="/events"
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "gap-1.5",
                  )}
                >
                  View all events
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </>
          )}
        </Container>
      </Section>

      {/* Big Statement */}
      <Section className="border-t border-border bg-muted/20">
        <Container className="relative border-left-right py-20 sm:py-32 px-2">
          <div className="flex flex-col items-center text-center space-y-6">
            <Separator className="w-16 mb-4" />
            <h2 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tighter text-foreground">
              Crafted with care.
            </h2>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl leading-relaxed">
              Built for the community, by the community. Every event is a story
              waiting to be told.
            </p>
            <p className="text-sm text-muted-foreground pt-8">
              © {new Date().getFullYear()} All rights reserved.
            </p>
          </div>
        </Container>
      </Section>
    </main>
  );
}
