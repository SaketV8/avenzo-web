"use client";
import Link from "next/link";
import Container from "../layout/Container";
import { useSession, useSignOut } from "@/lib/auth/create-auth-client";
import { Button } from "../ui/button";
import { LogOutIcon, SquarePen, Ticket, User2, CalendarCheck } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

export default function NavBar() {
  const { data: session, isPending } = useSession();

  const signOut = useSignOut();

  const handleLogout = () => {
    signOut.mutate();
  };

  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur">
      <Container className="border-left-right px-2">
        <nav className="flex h-16 items-center justify-between">
          <Link href="/" className="text-xl font-bold">
            Avenzo
          </Link>

          <div className="flex items-center gap-8">
            <Link href="/events">Events</Link>
            {/* <Link href="/auth/login">Login</Link> */}
            {/* <Link href="/about">About</Link> */}

            {!isPending &&
              (!session ? (
                <Link href="/auth/login">Login</Link>
              ) : (
                <>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button variant="outline">
                          <User2 data-icon="inline-start" />
                          {session?.name?.split(" ")[0]}
                        </Button>
                      }
                    />
                    <DropdownMenuContent align="end">
                      <DropdownMenuGroup>
                        <DropdownMenuLabel>My Account</DropdownMenuLabel>
                        <DropdownMenuItem render={<Link href="/profile" />}>
                          <User2 /> Profile
                        </DropdownMenuItem>
                      </DropdownMenuGroup>

                      <DropdownMenuSeparator />

                      <DropdownMenuGroup>
                        <DropdownMenuLabel>Events</DropdownMenuLabel>
                        <DropdownMenuItem render={<Link href="/my-events" />}>
                          <Ticket /> My Events
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          render={<Link href="/events/manage" />}
                        >
                          <CalendarCheck /> Manage
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          render={<Link href="/events/create" />}
                        >
                          <SquarePen /> Create
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                      
                      <DropdownMenuSeparator />

                      <DropdownMenuItem
                        onClick={handleLogout}
                        variant="destructive"
                      >
                        <LogOutIcon />
                        Log out
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ))}
          </div>
        </nav>
      </Container>
    </header>
  );
}
