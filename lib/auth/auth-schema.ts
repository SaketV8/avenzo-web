import { z } from "zod";

// --- inputs (also reusable as react-hook-form resolvers later) ---
export const signInSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

// export const signUpSchema = z.object({
//   name: z.string().min(2, "Name must be at least 2 characters").optional(),
//   email: z.string().email("Enter a valid email"),
//   password: z.string().min(8, "Password must be at least 8 characters"),
// });

export const signUpSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().min(1, "Email is required").email("Email must be valid"),
  password: z.string().min(1, "Password is required"),
  // phone: z
  //   .string()
  //   .min(10, "Phone must valid")
  //   .max(20, "Phone must valid")
  //   .optional(),
  phone: z
    .string()
    .refine(
      (value) => value === "" || (value.length >= 10 && value.length <= 20),
      "Phone must be between 10 and 20 characters",
    ),
  // profilePicture: z.string().optional(),
  profilePicture: z
    .string()
    .refine(
      (value) => value === "" || z.string().url().safeParse(value).success,
      "Profile picture must be a valid URL",
    ),
});

// --- server responses ---
// export const userSchema = z.object({
//   id: z.union([z.string(), z.number()]),
//   email: z.string().email(),
//   name: z.string().optional(),
// });

export const userSchema = z.object({
  id: z.union([z.string(), z.number()]),
  email: z.string().email(),
  name: z.string().optional(),
  phone: z.string().optional(),
  profilePicture: z.string().optional(),
  role: z.enum(["USER", "ADMIN"]),
});

export const authResponseSchema = z.object({
  jwt: z.string(),
});

export const registerUserResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().email(),
});

// --- inferred types ---
export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
export type User = z.infer<typeof userSchema>;
export type AuthResponse = z.infer<typeof authResponseSchema>;
export type RegisterUserResponse = z.infer<typeof registerUserResponseSchema>;
