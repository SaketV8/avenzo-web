'use client'
import { type DehydratedState, HydrationBoundary, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { getQueryClient } from '@/lib/get-query-client'
import type * as React from 'react'
import { useEffect } from 'react'
import { setAuthFailureHandler } from '@/lib/auth/api-client'
import { sessionKey } from '@/lib/auth/config'

interface TanStackQueryProvidersProps {
    children: React.ReactNode
    dehydratedState?: DehydratedState
}

export default function TanStackQueryProviders({ children, dehydratedState }: TanStackQueryProvidersProps) {
    const queryClient = getQueryClient()

    // Wire the non-React ky layer to the query cache exactly once.
    useEffect(() => {
        setAuthFailureHandler(() => {
            queryClient.setQueryData(sessionKey, null);
        });

        // Optional: clear on unmount so old closures don't linger
        return () => setAuthFailureHandler(null)
    }, [queryClient]);

    return (
        <QueryClientProvider client={queryClient}>
            {/* <HydrationBoundary state={dehydrate(queryClient)}> */}
            <HydrationBoundary state={dehydratedState}>
                {children}
                {/* <ReactQueryDevtools /> */}
            </HydrationBoundary>
        </QueryClientProvider>
    )
}