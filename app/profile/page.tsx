"use client";

import Container from "@/components/layout/Container";
import Section from "@/components/layout/Section";
import { Button } from "@/components/ui/button";
import {
  useRequireAuth,
  useSignIn,
  useSignOut,
} from "@/lib/auth/create-auth-client";
import Link from "next/link";
import {
  LogOut,
  Ticket,
  Mail,
  Phone,
  User,
  ArrowRight,
  CalendarCheck,
  SquarePen,
  BadgeCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Profile() {
  const {
    data: session,
    isPending,
    error,
  } = useRequireAuth({
    redirectTo: (pathname) =>
      `/auth/login?from=${encodeURIComponent(pathname)}`,
  });
  const signOut = useSignOut();

  return (
    <main>
      <Section>
        <Container className="relative border-left-right pt-20 min-[570px]:pt-8">
          <div className="flex flex-col items-center min-h-[60vh]">
            {/* Loading State */}
            {isPending && (
              <div className="flex flex-col items-center justify-center gap-3 py-20">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-foreground" />
                <p className="text-muted-foreground text-sm">
                  Loading your profile...
                </p>
              </div>
            )}

            {/* Authenticated Profile Card */}
            {session && (
              <div className="w-full max-w-md mx-auto flex flex-col gap-8">
                {/* Profile Card */}
                <div className="bg-card border rounded-2xl p-6 shadow-sm">
                  {/* Avatar */}
                  <div className="flex flex-col items-center mb-6">
                    <div className="relative">
                      <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center border-4 border-background shadow-md">
                        <User className="w-10 h-10 text-primary" />
                      </div>

                      {/* {session.profilePicture ? (
                        <img
                          src={session.profilePicture}
                          alt={session.name ?? "Profile"}
                          className="w-24 h-24 rounded-full object-cover border-4 border-background shadow-md"
                        />
                      ) : (
                        <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center border-4 border-background shadow-md">
                          <User className="w-10 h-10 text-primary" />
                        </div>
                      )} */}
                    </div>
                    <h2 className="mt-4 text-xl font-semibold">
                      {session.name ?? "User"}
                    </h2>
                    {session?.role === "ADMIN" && (
                      <Badge className="bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                        <BadgeCheck data-icon="inline-start" /> Admin
                      </Badge>
                    )}
                    <span className="mt-2 text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                      ID: {session.id}
                    </span>
                  </div>

                  {/* Info Rows */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                      <div className="w-9 h-9 rounded-lg bg-background flex items-center justify-center shrink-0">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-muted-foreground">Email</p>
                        <p className="text-sm font-medium truncate">
                          {session.email}
                        </p>
                      </div>
                    </div>

                    {session.phone && (
                      <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                        <div className="w-9 h-9 rounded-lg bg-background flex items-center justify-center shrink-0">
                          <Phone className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-muted-foreground">Phone</p>
                          <p className="text-sm font-medium truncate">
                            {session.phone}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Links */}
                <div className="flex flex-col gap-2">
                  <Link
                    href="/my-events"
                    className="group flex items-center justify-between p-4 rounded-xl border bg-card hover:bg-accent transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Ticket className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">My Events</p>
                        <p className="text-xs text-muted-foreground">
                          View your bookings
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                  <Link
                    href="/events/manage"
                    className="group flex items-center justify-between p-4 rounded-xl border bg-card hover:bg-accent transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                        <CalendarCheck className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Manage Events</p>
                        <p className="text-xs text-muted-foreground">
                          View events Managed by you
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                  <Link
                    href="/events/create"
                    className="group flex items-center justify-between p-4 rounded-xl border bg-card hover:bg-accent transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                        <SquarePen className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Create Event</p>
                        <p className="text-xs text-muted-foreground">
                          Create your events
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                  </Link>

                  <button
                    onClick={() => signOut.mutate()}
                    className="group flex items-center justify-between p-4 rounded-xl border bg-card hover:bg-destructive/5 hover:border-destructive/20 transition-colors text-left w-full"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-destructive/10 flex items-center justify-center">
                        <LogOut className="w-4 h-4 text-destructive" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Logout</p>
                        <p className="text-xs text-muted-foreground">
                          Sign out of your account
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>

                {/* Quick Link */}
                <div className="text-center">
                  <Link
                    href="/events"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4"
                  >
                    Browse all events
                  </Link>
                </div>
              </div>
            )}

            {/* AVENZO Branding */}
            <div className="mt-auto pt-16 pb-8 text-center">
              <h1 className="text-6xl sm:text-7xl font-bold tracking-tight text-foreground/90">
                AVENZO
              </h1>
              <p className="mt-2 text-xs tracking-[0.3em] uppercase text-muted-foreground">
                Crafted with care
              </p>
            </div>
          </div>
        </Container>
      </Section>
    </main>
  );
}
