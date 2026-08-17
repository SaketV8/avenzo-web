import { z } from "zod";

export const createEventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  venue: z.string().min(1, "Venue is required"),
  city: z.string().min(1, "City is required"),
  mapLink: z.string().min(1, "Map link is required"),
  capacity: z.number().min(1, "Capacity must be at least 1"),
  categoryId: z.number(),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  registrationDeadline: z.string().min(1, "Registration deadline is required"),
  status: z.enum([
    "DRAFT",
    "PUBLISHED",
    "REGISTRATION_CLOSED",
    "ONGOING",
    "COMPLETED",
    "CANCELLED",
  ]),
  // bannerImage: z.string().optional(),
  bannerImage: z.string(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;

export type EventStatus =
  | "DRAFT"
  | "PUBLISHED"
  | "REGISTRATION_CLOSED"
  | "ONGOING"
  | "COMPLETED"
  | "CANCELLED";

export type EventMemberRole = "OWNER" | "ORGANIZER" | "VOLUNTEER";

export const EVENT_MEMBER_ROLES: EventMemberRole[] = [
  "OWNER",
  "ORGANIZER",
  "VOLUNTEER",
];

export interface Event {
  id: number;
  title: string;
  description: string;
  venue: string;
  city: string;
  mapLink: string;
  startTime: string;
  endTime: string;
  registrationDeadline: string;
  capacity: number;
  availableSeats: number;
  bannerImage: string;
  status: EventStatus;
  categoryId: number;
  categoryName: string;
  createdAt: string;
  updatedAt: string;
}

export interface EventMember {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  userPhone: string;
  userProfilePicture: string;
  // eventMemberRole: "OWNER" | "MEMBER"; // add other roles if you have them
  // eventMemberRole: "OWNER" | "ORGANIZER" | "VOLUNTEER"; // add other roles if you have them
  eventMemberRole: EventMemberRole; // add other roles if you have them
  createdAt: string;
  updatedAt: string;
}

export interface EventDashboardStats {
  capacity: number;
  availableSeats: number;
  Registered: number;
  Attended: number;
  Organizers: number;
  Volunteers: number;
}

// export interface EventAttendee {
//   id: number;
//   userId: number;
//   userName: string;
//   userEmail: string;
//   userPhone: string;
//   userProfilePicture: string;
//   status: string; // "REGISTERED" | "WAITLISTED" | etc.
//   ticketNumber: string;
//   createdAt: string;
//   updatedAt: string;
// }

export interface EventRegistration {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  userPhone: string;
  userProfilePicture: string;
  // status: string; // "REGISTERED" | "WAITLISTED" | "CANCELLED" | "CHECKED_IN" | etc.
  status: "REGISTERED" | "WAITLISTED" | "ATTENDED" | "NO_SHOW" | "CANCELLED";
  ticketNumber: string;
  createdAt: string;
  updatedAt: string;
}
