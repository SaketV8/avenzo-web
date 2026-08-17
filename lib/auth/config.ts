export const AUTH_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1",
  // NOTE: no leading slash — ky's prefixUrl requires relative paths
  endpoints: {
    signIn: "auth/login",
    signUp: "auth/register",
    signOut: "auth/logout",
    refresh: "auth/refresh",
    me: "auth/me",
  },
} as const;

// single source of truth for the session query key
export const sessionKey = ["session"] as const;