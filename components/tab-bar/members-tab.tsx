"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  allUsersQueryOptions,
  eventMembersQueryOptions,
  useEventMemberMutations,
} from "@/lib/query/event-query-option";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  EventMemberRole,
  EVENT_MEMBER_ROLES,
} from "@/lib/schema/event-schema";
import { Mail, Phone, Plus, Trash2 } from "lucide-react";

interface MembersTabProps {
  eventId: string;
}

const roleVariantMap: Record<EventMemberRole, "default" | "secondary" | "outline"> = {
  OWNER: "default",
  ORGANIZER: "secondary",
  VOLUNTEER: "outline",
};

const MembersTab = ({ eventId }: MembersTabProps) => {
  const { data, isLoading, error } = useQuery(
    eventMembersQueryOptions(eventId),
  );
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedRole, setSelectedRole] = useState<EventMemberRole>("VOLUNTEER");

  const { addMember, updateMemberRole, removeMember } =
    useEventMemberMutations(eventId);

  const { data: allUsers } = useQuery({
    ...allUsersQueryOptions,
    enabled: isAddOpen,
  });

  const existingUserIds = new Set(data?.map((m) => Number(m.userId)) ?? []);
  const availableUsers =
    allUsers?.filter((u) => !existingUserIds.has(Number(u.id))) ?? [];

  const handleAdd = () => {
    if (!selectedUserId) return;
    addMember.mutate(
      { userId: Number(selectedUserId) },
      {
        onSuccess: () => {
          setIsAddOpen(false);
          setSelectedUserId("");
          setSelectedRole("VOLUNTEER");
        },
      },
    );
  };

  const handleRoleChange = (userId: number, role: EventMemberRole) => {
    updateMemberRole.mutate({ userId, role });
  };

  const handleRemove = (userId: number) => {
    removeMember.mutate(userId);
  };

  if (isLoading) {
    return (
      <Card className="border-border overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-9 w-28" />
        </CardHeader>
        <CardContent className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-destructive/50 bg-destructive/10 overflow-hidden">
        <CardContent className="p-6 text-center text-destructive">
          Failed to load members. Please try again.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle className="text-lg font-semibold text-foreground">
          Members
        </CardTitle>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger
            render={
              <Button size="sm" className="gap-1.5 shrink-0">
                <Plus className="h-4 w-4" />
                Add Member
              </Button>
            }
          />
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add Member</DialogTitle>
              <DialogDescription>
                Select a user and assign a role to add them to this event.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  User
                </label>
                <Select
                  value={selectedUserId}
                  onValueChange={(val) => setSelectedUserId(val ?? "")}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a user" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableUsers.length === 0 && (
                      <div className="px-2 py-4 text-center text-sm text-muted-foreground">
                        No available users
                      </div>
                    )}
                    {availableUsers.map((user) => (
                      <SelectItem key={String(user.id)} value={String(user.id)}>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarImage src={user.profilePicture ?? ""} />
                            <AvatarFallback className="text-[10px]">
                              {(user.name ?? "U").slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span className="truncate">
                            {user.name ?? "Unknown"}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Role
                </label>
                <Select
                  value={selectedRole}
                  onValueChange={(val) =>
                    setSelectedRole(val as EventMemberRole)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EVENT_MEMBER_ROLES.map((role) => (
                      <SelectItem key={role} value={role}>
                        {role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleAdd}
                disabled={!selectedUserId || addMember.isPending}
              >
                {addMember.isPending ? "Adding..." : "Add Member"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table className="min-w-175">
            <TableCaption className="text-muted-foreground px-4 pb-4">
              A list of all members managing this event.
            </TableCaption>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-15">#</TableHead>
                <TableHead>Member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead className="text-right">Added</TableHead>
                <TableHead className="w-20 text-center">Remove</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!data || data.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-32 text-center text-muted-foreground"
                  >
                    No members found.
                  </TableCell>
                </TableRow>
              ) : (
                data.map((member, idx) => (
                  <TableRow key={member.id}>
                    <TableCell className="font-medium text-muted-foreground">
                      {idx + 1}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 border border-border">
                          <AvatarImage
                            src={member.userProfilePicture}
                            alt={member.userName}
                          />
                          <AvatarFallback className="bg-muted text-muted-foreground text-xs">
                            {member.userName
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .toUpperCase()
                              .slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="font-medium text-foreground">
                            {member.userName}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            ID: {member.userId}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={member.eventMemberRole}
                        onValueChange={(val) =>
                          handleRoleChange(
                            member.userId,
                            val as EventMemberRole,
                          )
                        }
                        disabled={updateMemberRole.isPending}
                      >
                        <SelectTrigger className="w-35 h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {EVENT_MEMBER_ROLES.map((role) => (
                            <SelectItem key={role} value={role}>
                              <div className="flex items-center gap-2">
                                <Badge
                                  variant={roleVariantMap[role]}
                                  className="text-[10px] px-1.5 py-0"
                                >
                                  {role}
                                </Badge>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1 text-sm">
                        <div className="flex items-center gap-1.5 text-foreground">
                          <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="truncate max-w-40">
                            {member.userEmail}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <Phone className="h-3.5 w-3.5" />
                          {member.userPhone}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-sm text-muted-foreground">
                      {new Date(member.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-center">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={() => handleRemove(member.userId)}
                        disabled={removeMember.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};

export default MembersTab;