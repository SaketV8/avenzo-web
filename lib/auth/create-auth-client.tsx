"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { HTTPError } from "ky";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { api } from "./api-client";
import { setToken, clearToken, getToken } from "./token";
import { AUTH_CONFIG, sessionKey } from "./config";
import type {
  User,
  SignInInput,
  SignUpInput,
  AuthResponse,
  RegisterUserResponse,
} from "./auth-schema";
import { clearIsAuthenticated, getIsAuthenticated, setIsAuthenticated } from "./is-authenticated";

export function createAuthClient() {
  // -------- useSession (query: options override, NO callback override) ----
  function useSession(
    options?: Omit<UseQueryOptions<User | null>, "queryKey" | "queryFn">
  ) {
    return useQuery({
      queryKey: sessionKey,
      staleTime: 15 * 60 * 1000, // 15 min
      queryFn: async (): Promise<User | null> => {
        // Boot-refresh: memory token is gone after reload, so recover it
        // from the httpOnly refresh cookie before hitting /me.
        if (!getToken()) {
          // edge case - when there no refesh cookies, like first time auth page,
          // then this avoid the reductant /refresh call
          // NOTE: this is not source of truth for auth, 
          // just a early check to avoid redundant /refresh call
          // if (!(getIsAuthenticated() === "true")) {
          if (!(getIsAuthenticated() === "true")) {
            console.log(getIsAuthenticated());
            console.log("[auth][session] no IsAuthenticated cookie — treating as logged out");
            return null;
          }

          console.log("[auth][session] no token — boot refresh");
          try {
            const res = await fetch(
              `${AUTH_CONFIG.baseUrl}/${AUTH_CONFIG.endpoints.refresh}`,
              { method: "POST", credentials: "include" }
            );
            if (!res.ok) {
              console.log("[auth][session] boot refresh failed:", res.status);
              clearToken();
              clearIsAuthenticated();
              return null;
            }
            const data = (await res.json()) as { jwt: string };
            setToken(data.jwt);
            setIsAuthenticated()
            console.log("[auth][session] boot refresh ok — token stored");
          } catch (e) {
            console.log("[auth][session] boot refresh threw:", e);
            clearToken();
            clearIsAuthenticated();
            return null;
          }
        }

        try {
          return await api.get(AUTH_CONFIG.endpoints.me).json<User>();
        } catch (err) {
          if (err instanceof HTTPError && err.response.status === 401) {
            console.log("[auth][session] /me 401 — treating as logged out");
            return null;
          }
          throw err;
        }
      },
      // staleTime: 5 * 60 * 1000,
      retry: false,
      ...options, // override staleTime / enabled / select — but NOT callbacks (v5 removed them)
    });
  }

  // -------- useRequireAuth (the guard that redirects) ---------------------
  function useRequireAuth(options?: {
    redirectTo?: string | ((currentPath: string) => string);
  }) {
    const session = useSession();
    const router = useRouter();
    const pathname = usePathname();

    // Keep the latest redirectTo without it being an effect dependency,
    // so callers can pass inline functions without re-triggering the effect.
    const redirectToRef = useRef(options?.redirectTo);
    redirectToRef.current = options?.redirectTo;

    useEffect(() => {
      if (!session.isPending && !session.data) {
        const rt = redirectToRef.current;
        const target =
          typeof rt === "function"
            ? rt(pathname)
            : `${rt ?? "/login"}?from=${encodeURIComponent(pathname)}`;

        console.log("[auth][guard] no session — redirecting to", target);
        router.replace(target);
      }
    }, [session.isPending, session.data, pathname, router]);

    return session; // read isPending to render a spinner while resolving
  }

  // -------- useSignIn (mutation: merged callbacks) -----------------------
  function useSignIn(
    options?: Omit<UseMutationOptions<AuthResponse, Error, SignInInput>,
      "mutationFn"
    >
  ) {
    const qc = useQueryClient();
    return useMutation({
      ...options, // spread FIRST so mutationFn below can't be overridden
      mutationFn: (input: SignInInput) =>
        api
          .post(AUTH_CONFIG.endpoints.signIn, { json: input })
          .json<AuthResponse>(),
      onSuccess: async (data, vars, onMutateResult, ctx) => {
        // ---- internal (always runs) ----
        setToken(data.jwt);
        setIsAuthenticated();
        const user = await api.get(AUTH_CONFIG.endpoints.me).json<User>();
        qc.setQueryData(sessionKey, user);
        // ---- your override (runs after login is fully established) ----
        await options?.onSuccess?.(data, vars, onMutateResult, ctx);
      },
      onError: (err, vars, mutationResult, ctx) => options?.onError?.(err, vars, mutationResult, ctx),
      onSettled: (data, err, vars, mutationResult, ctx) =>
        options?.onSettled?.(data, err, vars, mutationResult, ctx),
    });
  }

  // -------- useSignUp (mutation: no token, merged callbacks) -------------
  function useSignUp(
    options?: Omit<UseMutationOptions<RegisterUserResponse, Error, SignUpInput>,
      "mutationFn"
    >
  ) {
    return useMutation({
      ...options,
      mutationFn: (input: SignUpInput) =>
        api
          .post(AUTH_CONFIG.endpoints.signUp, { json: input })
          .json<RegisterUserResponse>(),
      // account created; no token, no session write. Your onSuccess/onError
      // /onSettled still run via the spread above.
    });
  }

  // -------- useSignOut (mutation: merged, local cleanup guaranteed) ------
  function useSignOut(
    options?: Omit<UseMutationOptions<void, Error, void>, "mutationFn">
  ) {
    const qc = useQueryClient();
    return useMutation({
      ...options,
      mutationFn: async () => {
        try {
          await api.post(AUTH_CONFIG.endpoints.signOut);
        } catch {
          /* ignore — local cleanup happens below regardless */
        }
      },
      onSettled: (data, err, vars, mutationResult, ctx) => {
        // ---- internal cleanup ALWAYS runs ----
        clearToken();
        clearIsAuthenticated();
        qc.setQueryData(sessionKey, null);

        // clear all queries
        qc.clear();
        
        // ---- your override ----
        options?.onSettled?.(data, err, vars, mutationResult, ctx);
      },
    });
  }

  return { useSession, useRequireAuth, useSignIn, useSignUp, useSignOut };
}

export const authClient = createAuthClient();
export const { useSession, useRequireAuth, useSignIn, useSignUp, useSignOut } = authClient;