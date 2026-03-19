import { useState } from "react";
import { Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Ednov8Logo } from "@/components/edinov8-logo";
import { WhatsAppFloatingButton } from "@/components/whatsapp-button";
import { useTheme } from "@/components/theme-provider";
import {
  ArrowLeft,
  CheckCircle2,
  Sun,
  Moon,
  CalendarDays,
  Clock,
} from "lucide-react";

const TIME_SLOTS = [
  "9:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "1:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
];

const SESSION_TYPES = [
  { value: "intro_call", label: "Introductory Call (Free)" },
  { value: "mentorship", label: "Mentorship Session" },
  { value: "review", label: "Progress Review" },
];

const bookingSchema = z.object({
  studentName: z.string().min(2, "Name is required"),
  studentEmail: z.string().email("Valid email required"),
  studentPhone: z.string().min(10, "Valid phone number required"),
  date: z.string().min(1, "Select a date"),
  timeSlot: z.string().min(1, "Select a time slot"),
  sessionType: z.string().default("mentorship"),
  notes: z.string().nullable().optional(),
  status: z.string().default("pending"),
  createdAt: z.string().default(() => new Date().toISOString().split("T")[0]),
});

type BookingForm = z.infer<typeof bookingSchema>;

function getNextWeekdays(count: number): { value: string; label: string }[] {
  const days: { value: string; label: string }[] = [];
  const date = new Date();
  date.setDate(date.getDate() + 1); // start from tomorrow
  while (days.length < count) {
    const dayOfWeek = date.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      const iso = date.toISOString().split("T")[0];
      const label = date.toLocaleDateString("en-NG", {
        weekday: "short",
        month: "short",
        day: "numeric",
      });
      days.push({ value: iso, label });
    }
    date.setDate(date.getDate() + 1);
  }
  return days;
}

export default function BookSessionPage() {
  const [submitted, setSubmitted] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const availableDates = getNextWeekdays(10);

  const form = useForm<BookingForm>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      studentName: "",
      studentEmail: "",
      studentPhone: "",
      date: "",
      timeSlot: "",
      sessionType: "mentorship",
      notes: null,
      status: "pending",
      createdAt: new Date().toISOString().split("T")[0],
    },
  });

  const bookingMutation = useMutation({
    mutationFn: async (data: BookingForm) => {
      const res = await apiRequest("POST", "/api/bookings", data);
      return res.json();
    },
    onSuccess: () => {
      setSubmitted(true);
    },
  });

  const onSubmit = (data: BookingForm) => {
    bookingMutation.mutate(data);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <h2 className="text-lg font-bold mb-2" data-testid="text-booking-success">Session Booked</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Your session request has been submitted. We'll confirm your booking within 24 hours via email or WhatsApp.
            </p>
            <div className="flex flex-col gap-2">
              <Link href="/">
                <Button variant="secondary" className="w-full" data-testid="button-booking-home">Back to Home</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 sticky top-0 z-50 bg-background/80 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2">
            <Ednov8Logo size={28} />
            <span className="font-semibold text-sm">EDNOV8 AI</span>
          </Link>
          <Button size="icon" variant="ghost" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-6 py-12">
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground mb-4 hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-3 h-3" /> Back to program details
          </Link>
          <h1 className="text-xl font-bold mb-2" data-testid="text-booking-title">Book a Session</h1>
          <p className="text-sm text-muted-foreground">
            Schedule a one-on-one session with your mentor. Choose a date and time that works for you.
          </p>
        </div>

        {/* Available dates visual */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <CalendarDays className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">Available Dates</span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {availableDates.slice(0, 5).map((d) => (
              <button
                key={d.value}
                type="button"
                onClick={() => form.setValue("date", d.value, { shouldValidate: true })}
                className={`rounded-md border px-2 py-3 text-center text-xs transition-colors ${
                  form.watch("date") === d.value
                    ? "border-primary bg-primary/10 text-foreground font-medium"
                    : "border-border hover:border-primary/50 text-muted-foreground"
                }`}
                data-testid={`button-date-${d.value}`}
              >
                {d.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-5 gap-2 mt-2">
            {availableDates.slice(5, 10).map((d) => (
              <button
                key={d.value}
                type="button"
                onClick={() => form.setValue("date", d.value, { shouldValidate: true })}
                className={`rounded-md border px-2 py-3 text-center text-xs transition-colors ${
                  form.watch("date") === d.value
                    ? "border-primary bg-primary/10 text-foreground font-medium"
                    : "border-border hover:border-primary/50 text-muted-foreground"
                }`}
                data-testid={`button-date-${d.value}`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Time slots */}
        {form.watch("date") && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">Available Times</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => form.setValue("timeSlot", slot, { shouldValidate: true })}
                  className={`rounded-md border px-3 py-2 text-sm transition-colors ${
                    form.watch("timeSlot") === slot
                      ? "border-primary bg-primary/10 text-foreground font-medium"
                      : "border-border hover:border-primary/50 text-muted-foreground"
                  }`}
                  data-testid={`button-time-${slot.replace(/[: ]/g, "-")}`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="studentName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Adaeze Okonkwo" {...field} data-testid="input-booking-name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="studentEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="email@example.com" {...field} data-testid="input-booking-email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="studentPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl>
                      <Input placeholder="08012345678" {...field} data-testid="input-booking-phone" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="sessionType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Session Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-session-type">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {SESSION_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Any specific topics you'd like to discuss..."
                      {...field}
                      value={field.value || ""}
                      data-testid="input-booking-notes"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Summary */}
            {form.watch("date") && form.watch("timeSlot") && (
              <Card className="bg-muted/50">
                <CardContent className="p-4">
                  <h3 className="font-semibold text-sm mb-2">Booking Summary</h3>
                  <div className="text-sm space-y-1 text-muted-foreground">
                    <p>Date: {new Date(form.watch("date") + "T12:00:00").toLocaleDateString("en-NG", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
                    <p>Time: {form.watch("timeSlot")}</p>
                    <p>Type: {SESSION_TYPES.find((t) => t.value === form.watch("sessionType"))?.label}</p>
                  </div>
                </CardContent>
              </Card>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={bookingMutation.isPending || !form.watch("date") || !form.watch("timeSlot")}
              data-testid="button-submit-booking"
            >
              {bookingMutation.isPending ? "Booking..." : "Book Session"}
            </Button>
            {bookingMutation.isError && (
              <p className="text-sm text-destructive text-center">
                Something went wrong. Please try again.
              </p>
            )}
          </form>
        </Form>
      </div>

      <WhatsAppFloatingButton />
    </div>
  );
}
