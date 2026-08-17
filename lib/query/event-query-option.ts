// import { queryOptions, useMutation } from "@tanstack/react-query";
// import { api, authApi, publicApi } from "../auth/api-client";
// import { AUTH_CONFIG } from "../auth/config";
// import { HTTPError } from "ky";
// import { EventSchema, RegistrationStatus, RegistrationStatusSchema } from "../schema/event-schema";
// import { getQueryClient } from "../get-query-client";

// export const eventsQueryOptions = queryOptions({
//   queryKey: ["events"],
//   staleTime: 60 * 60 * 1000, // 30 min
//   queryFn: async (): Promise<Event[]> => {
//     // const res = await fetch(`http://localhost:8080/api/v1/events`);
//     // if (!res.ok) {
//     //   throw new Error("Failed to fetch events");
//     // }
//     // return res.json();
//     // ======
//     try {
//       return await publicApi.get("events").json<Event[]>();
//     } catch (err) {
//       if (err instanceof HTTPError) {
//         throw new Error("Failed to fetch events");
//       }

//       throw err;
//     }
//   },
// });

// =========================
// =========================
// =========================

import { queryOptions, useMutation } from "@tanstack/react-query";
import { publicApi, authApi } from "../auth/api-client";
import { HTTPError } from "ky";
import {
  CreateEventInput,
  Event,
  // EventAttendee,
  EventDashboardStats,
  EventMember,
  EventRegistration,
} from "../schema/event-schema";
import { getQueryClient } from "../get-query-client";
import { toast } from "@/components/ui/toast";
import { User } from "../auth/auth-schema";

// get all events
export const eventsQueryOptions = queryOptions({
  queryKey: ["events"],
  staleTime: 60 * 60 * 1000, // 1 hour
  queryFn: async (): Promise<Event[]> => {
    try {
      return await publicApi.get("events").json<Event[]>();
    } catch (err) {
      if (err instanceof HTTPError) {
        throw new Error("Failed to fetch events");
      }
      throw err;
    }
  },
});

// get particular event details
export const eventDetailQueryOptions = (eventId: string) =>
  queryOptions({
    queryKey: ["event", eventId] as const,
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<Event> => {
      try {
        return await publicApi.get(`events/${eventId}`).json<Event>();
      } catch (err) {
        if (err instanceof HTTPError) {
          throw new Error("Failed to fetch event details");
        }
        throw err;
      }
    },
  });

//////////////////////////////////////////////////
//////////////////////////////////////////////////
export interface MyRegistrationStatus {
  registered: boolean;
  registrationId?: number;
  status?: string; // "REGISTERED" | "WAITLISTED" | etc.
  ticketNumber?: string;
}

// get particular event registration status for current user
export const myRegistrationQueryOptions = (eventId: string) =>
  queryOptions({
    queryKey: ["event", eventId, "my-registration"] as const,
    queryFn: async (): Promise<MyRegistrationStatus> => {
      try {
        // If found → registered
        const data = await authApi
          .get(`events/${eventId}/register/me`)
          .json<{ id: number; status: string; ticketNumber: string }>();

        return {
          registered: true,
          registrationId: data.id,
          status: data.status,
          ticketNumber: data.ticketNumber,
        };
      } catch (err) {
        // Not logged in
        if (err instanceof HTTPError && err.response.status === 401) {
          return { registered: false };
        }
        // Not registered for this event
        if (err instanceof HTTPError && err.response.status === 404) {
          return { registered: false };
        }
        throw err;
      }
    },
  });

// get all event registered by current user
export const myEventRegistrations = queryOptions({
  queryKey: ["events", "my-events"],
  staleTime: 10 * 60 * 1000, // 10 min
  queryFn: async (): Promise<Event[]> => {
    try {
      return await authApi.get("registrations/me").json<Event[]>();
    } catch (err) {
      if (err instanceof HTTPError) {
        throw new Error("Failed to fetch registered events");
      }
      throw err;
    }
  },
});

// get members for current event
export const eventMembersQueryOptions = (eventId: string) =>
  queryOptions({
    queryKey: ["event", eventId, "members"] as const,
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<EventMember[]> => {
      try {
        return await authApi
          .get(`events/${eventId}/members`)
          .json<EventMember[]>();
      } catch (err) {
        if (err instanceof HTTPError) {
          throw new Error("Failed to fetch event members");
        }
        throw err;
      }
    },
  });

// get all events managed by particular user
export const myManagedEvents = queryOptions({
  queryKey: ["events", "my-managed-events"],
  staleTime: 10 * 60 * 1000, // 10 min
  queryFn: async (): Promise<Event[]> => {
    try {
      return await authApi.get("events/manage/me").json<Event[]>();
    } catch (err) {
      if (err instanceof HTTPError) {
        throw new Error("Failed to fetch events managed by me");
      }
      throw err;
    }
  },
});

export const eventDashboardQueryOptions = (eventId: string) =>
  queryOptions({
    queryKey: ["event", eventId, "dashboard"] as const,
    staleTime: 2 * 60 * 1000, // 2 min — dashboard data changes often
    queryFn: async (): Promise<EventDashboardStats> => {
      try {
        return await authApi
          .get(`events/${eventId}/dashboard`)
          .json<EventDashboardStats>();
      } catch (err) {
        if (err instanceof HTTPError) {
          throw new Error("Failed to fetch event dashboard");
        }
        throw err;
      }
    },
  });

export const eventRegistrationsQueryOptions = (eventId: string) =>
  queryOptions({
    queryKey: ["event", eventId, "registrations"] as const,
    // staleTime: 2 * 60 * 1000, // 2 min
    staleTime: 0,
    queryFn: async (): Promise<EventRegistration[]> => {
      try {
        return await authApi
          .get(`events/${eventId}/registrations`)
          .json<EventRegistration[]>();
      } catch (err) {
        if (err instanceof HTTPError) {
          throw new Error("Failed to fetch registrations");
        }
        throw err;
      }
    },
  });

// export interface AllUser {
//   id: number;
//   name: string;
//   email: string;
//   phone: string;
//   profilePicture: string;
//   role: string;
// }

export const allUsersQueryOptions = queryOptions({
  queryKey: ["users", "all"],
  staleTime: 5 * 60 * 1000, // 5 min
  // queryFn: async (): Promise<AllUser[]> => {
  queryFn: async (): Promise<User[]> => {
    try {
      // return await authApi.get("users").json<AllUser[]>();
      return await authApi.get("users").json<User[]>();
    } catch (err) {
      if (err instanceof HTTPError) {
        throw new Error("Failed to fetch users");
      }
      throw err;
    }
  },
});

//////////////////////////////////////////////////
//////////////////////////////////////////////////

// ========== mutations ==========

//////////////////////////////////////////////////
//////////////////////////////////////////////////
export function useEventRegistration(eventId: string) {
  const queryClient = getQueryClient();

  const register = useMutation({
    mutationFn: async () => {
      return await authApi.post(`events/${eventId}/register`).json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["event", eventId, "my-registration"],
      });

      queryClient.invalidateQueries({
        queryKey: ["event", eventId],
      });

      queryClient.invalidateQueries({
        queryKey: ["events", "my-events"],
      });

      queryClient.invalidateQueries({
        queryKey: ["event", eventId, "members"],
      });
    },
  });

  const deregister = useMutation({
    mutationFn: async () => {
      return await authApi.delete(`events/${eventId}/register`).json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["event", eventId, "my-registration"],
      });

      queryClient.invalidateQueries({
        queryKey: ["event", eventId],
      });

      queryClient.invalidateQueries({
        queryKey: ["event", eventId, "members"],
      });

      queryClient.invalidateQueries({
        queryKey: ["events", "my-events"],
      });
    },
  });

  const cancelEvent = useMutation({
    mutationFn: async () => {
      return authApi.delete(`events/${eventId}`).json();
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["event", eventId],
      });

      queryClient.invalidateQueries({
        queryKey: ["event", eventId, "my-registration"],
      });

      queryClient.invalidateQueries({
        queryKey: ["event", eventId, "members"],
      });

      queryClient.invalidateQueries({
        queryKey: ["events"],
      });

      queryClient.invalidateQueries({
        queryKey: ["events", "my-events"],
      });

      queryClient.invalidateQueries({
        queryKey: ["events", "my-managed-events"],
      });

      toast.add({
        type: "success",
        description: "Event deleted (cancelled) successfully.",
        priority: "high",
      });
    },
  });

  return { register, deregister, cancelEvent };
}

// create new events
export function useCreateEvent() {
  const queryClient = getQueryClient();

  return useMutation({
    mutationFn: async (data: CreateEventInput) => {
      return await authApi
        .post("events", { json: data })
        .json<{ status: string }>();
    },
    onSuccess: (data) => {
      console.log("Event creation status:", data.status);
      toast.add({
        type: "success",
        description: "Event has been created.",
        priority: "high",
      });

      queryClient.invalidateQueries({
        queryKey: ["events"],
      });

      queryClient.invalidateQueries({
        queryKey: ["events", "my-events"],
      });

      queryClient.invalidateQueries({
        queryKey: ["events", "my-managed-events"],
      });
    },
    onError: (err) => {
      if (err instanceof HTTPError) {
        console.error("Failed to create event:", err.response.statusText);
        toast.add({
          type: "error",
          description: "The Event could not be created.",
          priority: "high",
        });
      }
      throw err;
    },
  });
}

// update particular events
export function useUpdateEvent(eventId: string) {
  const queryClient = getQueryClient();

  return useMutation({
    mutationFn: async (data: CreateEventInput) => {
      return await authApi
        .put(`events/${eventId}`, { json: data })
        .json<{ status: string }>();
    },
    onSuccess: (data) => {
      console.log("Event update status:", data.status);
      toast.add({
        type: "success",
        description: "Event has been updated.",
        priority: "high",
      });

      queryClient.invalidateQueries({
        queryKey: ["event", eventId],
      });

      queryClient.invalidateQueries({
        queryKey: ["events"],
      });

      queryClient.invalidateQueries({
        queryKey: ["events", "my-events"],
      });

      queryClient.invalidateQueries({
        queryKey: ["events", "my-managed-events"],
      });
    },
    onError: (err) => {
      if (err instanceof HTTPError) {
        console.error("Failed to update event:", err.response.statusText);
        toast.add({
          type: "error",
          description: "The Event could not be updated.",
          priority: "high",
        });
      }
      throw err;
    },
  });
}

// export function useEventMemberMutations(eventId: string) {
//   const queryClient = getQueryClient();

//   const addMember = useMutation({
//     mutationFn: async ({
//       userId,
//       // role,
//     }: {
//       userId: number;
//       // role: string | null;
//     }) => {
//       return await authApi
//         // .post(`events/${eventId}/members`, { json: { userId, role } })
//         .post(`events/${eventId}/members/${userId}`)
//         .json();
//     },
//     onSuccess: () => {
//       queryClient.invalidateQueries({
//         queryKey: ["event", eventId, "members"],
//       });
//       toast.add({
//         type: "success",
//         description: "Member added successfully.",
//         priority: "high",
//       });
//     },
//     onError: (err) => {
//       if (err instanceof HTTPError) {
//         toast.add({
//           type: "error",
//           description: "Failed to add member.",
//           priority: "high",
//         });
//       }
//       throw err;
//     },
//   });

//   const updateMemberRole = useMutation({
//     mutationFn: async ({
//       // memberId,
//       userId,
//       role,
//     }: {
//       // memberId: number;
//       userId: number;
//       role: string | null;
//     }) => {
//       // NOTE: if your API uses the record `id` instead of `userId`, change memberId to member.id
//       return await authApi
//         // .put(`events/${eventId}/members/${memberId}`, { json: { role } })
//         .put(`events/${eventId}/members/${userId}`, { json: { role } })
//         .json();
//     },
//     onSuccess: () => {
//       queryClient.invalidateQueries({
//         queryKey: ["event", eventId, "members"],
//       });
//       toast.add({
//         type: "success",
//         description: "Member role updated.",
//         priority: "high",
//       });
//     },
//     onError: (err) => {
//       if (err instanceof HTTPError) {
//         toast.add({
//           type: "error",
//           description: "Failed to update role.",
//           priority: "high",
//         });
//       }
//       throw err;
//     },
//   });

//   const removeMember = useMutation({
//     // mutationFn: async (memberId: number) => {
//     mutationFn: async (userId: number) => {
//       return await authApi
//         // .delete(`events/${eventId}/members/${memberId}`)
//         .delete(`events/${eventId}/members/${userId}`)
//         .json();
//     },
//     onSuccess: () => {
//       queryClient.invalidateQueries({
//         queryKey: ["event", eventId, "members"],
//       });
//       toast.add({
//         type: "success",
//         description: "Member removed.",
//         priority: "high",
//       });
//     },
//     onError: (err) => {
//       if (err instanceof HTTPError) {
//         toast.add({
//           type: "error",
//           description: "Failed to remove member.",
//           priority: "high",
//         });
//       }
//       throw err;
//     },
//   });

//   return { addMember, updateMemberRole, removeMember };
// }

import { EventMemberRole } from "../schema/event-schema";

export function useEventMemberMutations(eventId: string) {
  const queryClient = getQueryClient();

  const addMember = useMutation({
    mutationFn: async ({ userId }: { userId: number }) => {
      return await authApi
        .post(`events/${eventId}/members/${userId}`)
        .json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["event", eventId, "members"],
      });
      toast.add({
        type: "success",
        description: "Member added successfully.",
        priority: "high",
      });
    },
    onError: (err) => {
      if (err instanceof HTTPError) {
        toast.add({
          type: "error",
          description: "Failed to add member.",
          priority: "high",
        });
      }
      throw err;
    },
  });

  const updateMemberRole = useMutation({
    mutationFn: async ({
      userId,
      role,
    }: {
      userId: number;
      role: EventMemberRole; // ← fixed: was string | null
    }) => {
      return await authApi
        .put(`events/${eventId}/members/${userId}`, { json: { role } })
        .json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["event", eventId, "members"],
      });
      toast.add({
        type: "success",
        description: "Member role updated.",
        priority: "high",
      });
    },
    onError: (err) => {
      if (err instanceof HTTPError) {
        toast.add({
          type: "error",
          description: "Failed to update role.",
          priority: "high",
        });
      }
      throw err;
    },
  });

  const removeMember = useMutation({
    mutationFn: async (userId: number) => {
      return await authApi
        .delete(`events/${eventId}/members/${userId}`)
        .json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["event", eventId, "members"],
      });
      toast.add({
        type: "success",
        description: "Member removed.",
        priority: "high",
      });
    },
    onError: (err) => {
      if (err instanceof HTTPError) {
        toast.add({
          type: "error",
          description: "Failed to remove member.",
          priority: "high",
        });
      }
      throw err;
    },
  });

  return { addMember, updateMemberRole, removeMember };
}
