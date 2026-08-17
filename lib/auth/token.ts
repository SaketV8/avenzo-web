// ---------------------------------------------------------------
// LIVE: memory-only access token.
// Wiped on hard reload — the httpOnly refresh cookie recovers it
// via the boot-refresh in useSession. XSS cannot reach it here.
// ---------------------------------------------------------------
let accessToken: string | null = null;

export function getToken(): string | null {
  return accessToken;
}

export function setToken(token: string | null): void {
  accessToken = token;
}

export function clearToken(): void {
  accessToken = null;
}

// ---------------------------------------------------------------
// ALTERNATIVE A — localStorage (persists across reload → skips the
// boot-refresh round-trip). Trade-off: XSS-readable. Not sent to server.
// ---------------------------------------------------------------
// const KEY = "access_token";
// export function getToken(): string | null {
//   return typeof window === "undefined" ? null : localStorage.getItem(KEY);
// }
// export function setToken(token: string | null): void {
//   if (typeof window === "undefined") return;
//   if (token) localStorage.setItem(KEY, token);
//   else localStorage.removeItem(KEY);
// }
// export function clearToken(): void {
//   if (typeof window !== "undefined") localStorage.removeItem(KEY);
// }

// ---------------------------------------------------------------
// ALTERNATIVE B — JS cookie via js-cookie (persists AND is sent to
// server, so it could revive server-side api.session() later).
// Trade-off: XSS-readable (not httpOnly). `npm i js-cookie`.
// ---------------------------------------------------------------
// import Cookies from "js-cookie";
// const KEY = "access_token";
// export function getToken(): string | null {
//   return Cookies.get(KEY) ?? null;
// }
// export function setToken(token: string | null): void {
//   if (token) Cookies.set(KEY, token, { sameSite: "lax", secure: true });
//   else Cookies.remove(KEY);
// }
// export function clearToken(): void {
//   Cookies.remove(KEY);
// }