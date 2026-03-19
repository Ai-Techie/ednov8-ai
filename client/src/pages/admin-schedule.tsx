import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CalendarDays,
  Clock,
  User,
  Mail,
  Phone,
  CheckCircle2,
  XCircle,
  MessageCircle,
} from "lucide-react";
import type { Booking } from "@shared/schema";

const statusColors: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  confirmed: "default",
  pending: "secondary",
  cancelled: "destructive",
  completed: "outline",
};

const sessionTypeLabels: Record<string, string> = {
  intro_call: "Intro Call",
  mentorship: "Mentorship",
  review: "Progress Review",
};

export default function AdminSchedule() {
  const { data: bookings, isLoading } = useQuery<Booking[]>({
    queryKey: ["/api/bookings"],
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await apiRequest("PATCH", `/api/bookings/${id}/status`, { status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
    },
  });

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + "T12:00:00");
    return date.toLocaleDateString("en-NG", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Group bookings by date
  const groupedBookings: Record<string, Booking[]> = {};
  if (bookings) {
    bookings.forEach((b) => {
      if (!groupedBookings[b.date]) {
        groupedBookings[b.date] = [];
      }
      groupedBookings[b.date].push(b);
    });
  }

  const sortedDates = Object.keys(groupedBookings).sort();

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold" data-testid="text-schedule-title">Schedule</h1>
          <p className="text-sm text-muted-foreground">
            Manage 1:1 session bookings with students.
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays className="w-4 h-4" />
          <span>{bookings?.length ?? 0} bookings</span>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-4 w-32 mb-3" />
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : sortedDates.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            <CalendarDays className="w-8 h-8 mx-auto mb-3 opacity-50" />
            No bookings scheduled yet. Students can book sessions from the public booking page.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {sortedDates.map((date) => (
            <Card key={date} data-testid={`card-schedule-${date}`}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-primary" />
                  {formatDate(date)}
                  <Badge variant="outline" className="ml-auto text-xs">
                    {groupedBookings[date].length} session{groupedBookings[date].length !== 1 ? "s" : ""}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  {groupedBookings[date].map((booking) => (
                    <div
                      key={booking.id}
                      className="px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3"
                      data-testid={`row-booking-${booking.id}`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="flex-shrink-0 w-16 text-center">
                          <div className="flex items-center justify-center gap-1 text-sm font-medium">
                            <Clock className="w-3 h-3" />
                            {booking.timeSlot}
                          </div>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-0.5">
                            <User className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                            <p className="text-sm font-medium truncate">{booking.studentName}</p>
                            <Badge variant={statusColors[booking.status] || "secondary"} className="text-xs flex-shrink-0">
                              {booking.status}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {booking.studentEmail}
                            </span>
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {booking.studentPhone}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {sessionTypeLabels[booking.sessionType] || booking.sessionType}
                            </Badge>
                            {booking.notes && (
                              <span className="text-xs text-muted-foreground truncate">
                                {booking.notes}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0 ml-auto">
                        {booking.status === "pending" && (
                          <>
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() =>
                                statusMutation.mutate({ id: booking.id, status: "confirmed" })
                              }
                              disabled={statusMutation.isPending}
                              data-testid={`button-confirm-${booking.id}`}
                            >
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              Confirm
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                statusMutation.mutate({ id: booking.id, status: "cancelled" })
                              }
                              disabled={statusMutation.isPending}
                              data-testid={`button-cancel-${booking.id}`}
                            >
                              <XCircle className="w-3 h-3 mr-1" />
                              Decline
                            </Button>
                          </>
                        )}
                        {booking.status === "confirmed" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              statusMutation.mutate({ id: booking.id, status: "completed" })
                            }
                            disabled={statusMutation.isPending}
                            data-testid={`button-complete-${booking.id}`}
                          >
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Mark Done
                          </Button>
                        )}
                        <a
                          href={`https://wa.me/${booking.studentPhone.replace(/^0/, "234")}?text=${encodeURIComponent(
                            `Hi ${booking.studentName.split(" ")[0]}, this is regarding your EDNOV8 AI session on ${formatDate(booking.date)} at ${booking.timeSlot}.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center rounded-md text-sm font-medium h-8 px-3 border border-border hover:bg-accent transition-colors"
                          data-testid={`button-wa-${booking.id}`}
                        >
                          <MessageCircle className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
