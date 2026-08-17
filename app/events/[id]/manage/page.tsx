"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { eventMembersQueryOptions } from "@/lib/query/event-query-option";
import Container from "@/components/layout/Container";
import Section from "@/components/layout/Section";
import { useRequireAuth } from "@/lib/auth/create-auth-client";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DashBoardTab from "@/components/tab-bar/dashboard-tab";
import MembersTab from "@/components/tab-bar/members-tab";
import RegistrationsTab from "@/components/tab-bar/registrations-tab";

export type TabKey = "dashboard" | "registrations" | "members";

export default function Page() {
  const params = useParams();
  const router = useRouter();

  const eventId = params.id as string;

  const { data: session, isPending: sessionPending } = useRequireAuth({
    redirectTo: (pathname) =>
      `/auth/login?from=${encodeURIComponent(pathname)}`,
  });

  const { data: members } = useQuery({
    ...eventMembersQueryOptions(eventId),
    enabled: !!session, // only fetch when logged in
  });

  const isOwner = members?.some(
    (m) => m.userId === session?.id && m.eventMemberRole === "OWNER",
  );

  const tabsData: {
    value: TabKey;
    label: string;
    component: React.FC<{ eventId: string }>;
  }[] = [
    { value: "dashboard", label: "Dashboard", component: DashBoardTab },
    {
      value: "registrations",
      label: "Registrations",
      component: RegistrationsTab,
    },
    { value: "members", label: "Members", component: MembersTab },
  ];

  // if (isLoading || sessionPending) {
  if (sessionPending) {
    return (
      <Section>
        <Container className="border-left-right py-8 px-2">
          <div className="container mx-auto py-8">
            <p>Loading...</p>
          </div>
        </Container>
      </Section>
    );
  }

  if (!isOwner) {
    return (
      <Section>
        <Container className="border-left-right py-8 px-2">
          <div className="container mx-auto py-8">
            <p>Acess Denied</p>
          </div>
        </Container>
      </Section>
    );
  }

  return (
    <Section>
      <Container className="border-left-right py-8 px-2">
        <Tabs
          className="w-full"
        >
          <ScrollArea>
            <TabsList className="group-data-horizontal/tabs:h-14 p-2">
              {tabsData.map((tab) => {
                return (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className="relative h-full px-4 text-base data-active:bg-primary! data-active:text-primary-foreground! dark:data-active:border-transparent!"
                  >
                    {tab.label}
                  </TabsTrigger>
                );
              })}
            </TabsList>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
          {/* <div className="flex justify-center w-full"> */}
          <div className="w-full overflow-x-auto p-1">
            {tabsData.map((tab) => {
              const Component = tab.component;
              return (
                <TabsContent
                  key={tab.value}
                  value={tab.value}
                  className="mt-6 pb-10"
                >
                  <Component eventId={eventId} />
                </TabsContent>
              );
            })}
          </div>
        </Tabs>
      </Container>
    </Section>
  );
}
