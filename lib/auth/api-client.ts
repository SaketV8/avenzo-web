// import ky, { type KyInstance } from "ky";
// import { AUTH_CONFIG } from "./config";
// import { getToken, setToken, clearToken } from "./token";

// // Endpoints that must NOT trigger a refresh-on-401.
// // A bad-credentials 401 from signin, or a 401 from refresh itself,
// // should surface as an error — never kick off another refresh.
// // (/me is deliberately NOT here: its 401 is what drives the boot refresh.)
// const NO_REFRESH = [
//   AUTH_CONFIG.endpoints.signIn,
//   AUTH_CONFIG.endpoints.signUp,
//   AUTH_CONFIG.endpoints.signOut,
//   AUTH_CONFIG.endpoints.refresh,
// ];

// function isNoRefreshPath(url: string): boolean {
//   return NO_REFRESH.some((p) => url.includes(p));
// }

// // --- single-flight refresh lock ---------------------------------
// // Backend ROTATES the refresh token, so the old one dies the instant
// // refresh succeeds. If N requests 401 at once and each fires its own
// // refresh, the 2nd+ spend an already-invalidated token → spurious logout.
// // This shared promise guarantees exactly one refresh per tab.
// //
// // TODO: cross-tab refresh coordination (BroadcastChannel). This lock is
// // per-JS-context only; two tabs can still race the rotation. Mitigated
// // for now by a short grace window on the Spring Boot side.
// let refreshPromise: Promise<string | null> | null = null;

// async function requestRefresh(): Promise<string | null> {
//   try {
//     // Raw fetch on purpose — bypasses the hooks below so a 401 here
//     // can never recurse into another refresh attempt.
//     const res = await fetch(
//       `${AUTH_CONFIG.baseUrl}/${AUTH_CONFIG.endpoints.refresh}`,
//       {
//         method: "POST",
//         credentials: "include", // sends the httpOnly refresh cookie
//       }
//     );
//     if (!res.ok) return null;

//     const data = (await res.json()) as { jwt: string };
//     // const data = (await res.json()) as { accessToken: string };
//     // setToken(data.accessToken);
//     // return data.accessToken;
//     setToken(data.jwt);
//     return data.jwt;
//   } catch {
//     return null;
//   }
// }

// function refreshAccessToken(): Promise<string | null> {
//   if (!refreshPromise) {
//     refreshPromise = requestRefresh().finally(() => {
//       refreshPromise = null; // release the lock once settled
//     });
//   }
//   return refreshPromise;
// }

// // --- session-invalid handler ------------------------------------
// // Lets the ky layer (outside React) tell the query cache to flip the
// // whole app to logged-out. Wired up in the provider.
// let onAuthFailure: (() => void) | null = null;

// // export function setAuthFailureHandler(fn: () => void): void {
// export function setAuthFailureHandler(fn: (() => void) | null) {
//   onAuthFailure = fn;
// }

// function handleAuthFailure(): void {
//   clearToken();
//   onAuthFailure?.();
// }

// // --- the client -------------------------------------------------
// // Declared first so the afterResponse hook can reference `api` for the
// // retry. The closure resolves it at call time, after assignment.
// let api: KyInstance;

// api = ky.create({
//   prefix: AUTH_CONFIG.baseUrl,
//   credentials: "include", // needed so signin/out Set-Cookie/clear works
//   retry: 0, // we handle the auth retry manually below
//   hooks: {
//     beforeRequest: [
//       ({request}) => {
//         const token = getToken();
//         if (token) request.headers.set("Authorization", `Bearer ${token}`);
//       },
//     ],
//     afterResponse: [
//       async ({request, options, response}) => {
//         if (response.status !== 401) return response;
//         if (isNoRefreshPath(request.url)) return response;

//         // Already retried once with a fresh token and still 401 →
//         // give up, don't loop.
//         if (request.headers.get("X-Auth-Retry")) {
//           handleAuthFailure();
//           return response;
//         }

//         const newToken = await refreshAccessToken();
//         if (!newToken) {
//           handleAuthFailure();
//           return response;
//         }

//         // Retry the original request once, marked so the guard above
//         // catches it if it 401s again.
//         request.headers.set("Authorization", `Bearer ${newToken}`);
//         request.headers.set("X-Auth-Retry", "true");
//         return api(request, options);
//       },
//     ],
//   },
// });

// export { api };

import ky, { type KyInstance } from "ky";
import { AUTH_CONFIG } from "./config";
import { getToken, setToken, clearToken } from "./token";
import { clearIsAuthenticated, setIsAuthenticated } from "./is-authenticated";

const NO_REFRESH = [
  AUTH_CONFIG.endpoints.signIn,
  AUTH_CONFIG.endpoints.signUp,
  AUTH_CONFIG.endpoints.signOut,
  AUTH_CONFIG.endpoints.refresh,
];

function isNoRefreshPath(url: string): boolean {
  return NO_REFRESH.some((p) => url.includes(p));
}

// --- single-flight refresh lock ---------------------------------
// Backend ROTATES refresh tokens, so concurrent refreshes would spend
// an already-invalidated token → spurious logout. One refresh per tab.
// TODO: cross-tab refresh coordination (BroadcastChannel). Per-JS-context
// only for now; mitigated by a short grace window on the Spring side.
let refreshPromise: Promise<string | null> | null = null;

async function requestRefresh(): Promise<string | null> {
  console.log("[auth][refresh] → starting refresh");
  try {
    const res = await fetch(
      `${AUTH_CONFIG.baseUrl}/${AUTH_CONFIG.endpoints.refresh}`,
      { method: "POST", credentials: "include" }
    );
    if (!res.ok) {
      console.log("[auth][refresh] ✗ failed, status:", res.status);
      return null;
    }
    const data = (await res.json()) as { jwt: string };
    setToken(data.jwt);
    setIsAuthenticated()
    console.log("[auth][refresh] ✓ success, new token stored");
    return data.jwt;
  } catch (e) {
    console.log("[auth][refresh] ✗ threw:", e);
    return null;
  }
}

function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    console.log("[auth][refresh] no refresh in flight — locking");
    refreshPromise = requestRefresh().finally(() => {
      refreshPromise = null;
      console.log("[auth][refresh] lock released");
    });
  } else {
    console.log("[auth][refresh] awaiting in-flight refresh (single-flight)");
  }
  return refreshPromise;
}

// --- session-invalid handler ------------------------------------
let onAuthFailure: (() => void) | null = null;
// export function setAuthFailureHandler(fn: () => void): void {
export function setAuthFailureHandler(fn: (() => void) | null) {
  onAuthFailure = fn;
}
function handleAuthFailure(): void {
  console.log("[auth] session invalid — clearing token + session cache");
  clearToken();
  clearIsAuthenticated();

  onAuthFailure?.();
}

// --- the client -------------------------------------------------
let api: KyInstance;

api = ky.create({
  prefix: AUTH_CONFIG.baseUrl,
  credentials: "include",
  retry: 0,
  hooks: {
    beforeRequest: [
      ({ request }) => {
        const isRetry = request.headers.get("X-Auth-Retry") === "true";
        const token = getToken();
        if (token) request.headers.set("Authorization", `Bearer ${token}`);
        console.log(
          `[auth][req] ${isRetry ? "RETRY " : "FIRST "}${request.method} ${request.url}` +
          ` — token: ${token ? "attached" : "none"}`
        );
      },
    ],
    afterResponse: [
      async ({ request, options, response }) => {
        console.log(
          `[auth][res] ${request.method} ${request.url} → ${response.status}`
        );

        if (response.status !== 401) return response;

        if (isNoRefreshPath(request.url)) {
          console.log("[auth][res] 401 on no-refresh path — surfacing as-is");
          return response;
        }

        if (request.headers.get("X-Auth-Retry") === "true") {
          console.log("[auth][res] 401 AGAIN after retry — giving up");
          handleAuthFailure();
          return response;
        }

        console.log("[auth][res] 401 first-time — attempting refresh + retry");
        const newToken = await refreshAccessToken();
        if (!newToken) {
          console.log("[auth][res] refresh yielded no token — auth failure");
          handleAuthFailure();
          return response;
        }

        request.headers.set("Authorization", `Bearer ${newToken}`);
        request.headers.set("X-Auth-Retry", "true");
        console.log("[auth][res] retrying original request with new token");
        return api(request, options);
      },
    ],
  },
});

// here made this to compensate this publicApi because this api is the authApi one, so :)
const authApi = api;

// public api here :)))
const publicApi = ky.create({
  prefix: AUTH_CONFIG.baseUrl,
  retry: 0,
});

export { api, authApi, publicApi };
