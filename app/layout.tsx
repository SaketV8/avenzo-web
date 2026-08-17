import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import NavBar from "@/components/navbar";
import Footer from "@/components/footer";
import { dehydrate, type DehydratedState } from "@tanstack/react-query";
import TanStackQueryProviders from "@/provider/tanstack-query-provider";
import { getQueryClient } from "@/lib/get-query-client";
import { eventsQueryOptions } from "@/lib/query/event-query-option";
import { Toaster } from "@/components/ui/toast";
import CFthemeFixScript from "@/lib/fix/cf-theme-flash-fix";
import { ThemeProvider } from "@/provider/theme-provider";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Avenzo",
  description: "Discover Amazing Events",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(eventsQueryOptions);

  const dehydratedState: DehydratedState = dehydrate(queryClient);

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "h-full",
        "antialiased",
        geistSans.variable,
        geistMono.variable,
        "font-sans",
        inter.variable,
      )}
    >
      <head>
        {/*<ReactScan />*/}
        <CFthemeFixScript />
      </head>
      <body className="min-h-screen flex flex-col bg-background text-foreground">
        <TanStackQueryProviders dehydratedState={dehydratedState}>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <NavBar />

            <main className="flex-1">
              {/* <main className="h-[calc(100vh-64px)]"> */}
              {children}
            </main>

            <Footer />
            <Toaster />
          </ThemeProvider>
        </TanStackQueryProviders>
      </body>
    </html>
  );
}
