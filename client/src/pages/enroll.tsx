import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { syncToGoogleForm } from "@/lib/google-form-sync";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
import { WhatsAppFloatingButton, WhatsAppEnrollmentLink } from "@/components/whatsapp-button";
import { useTheme } from "@/components/theme-provider";
import { ArrowLeft, ArrowRight, CheckCircle2, Sun, Moon } from "lucide-react";

const enrollFormSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(10, "Valid phone number required"),
  age: z.number().min(13, "Must be at least 13 years old").max(25, "Maximum age is 25"),
  school: z.string().min(2, "School name is required"),
  classLevel: z.string().min(1, "Select a class level"),
  parentName: z.string().min(2, "Parent/guardian name is required"),
  parentPhone: z.string().min(10, "Valid phone number required"),
  parentEmail: z.string().email("Valid parent email required"),
  track: z.string().default("no-code"),
  format: z.string().default("online"),
  status: z.string().default("pending"),
  enrolledAt: z.string().default(() => new Date().toISOString().split("T")[0]),
  notes: z.string().nullable().optional(),
});

type EnrollForm = z.infer<typeof enrollFormSchema>;

export default function EnrollPage() {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [, navigate] = useLocation();
  const { theme, toggleTheme } = useTheme();

  const form = useForm<EnrollForm>({
    resolver: zodResolver(enrollFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      age: 15,
      school: "",
      classLevel: "",
      parentName: "",
      parentPhone: "",
      parentEmail: "",
      track: "no-code",
      format: "online",
      status: "pending",
      enrolledAt: new Date().toISOString().split("T")[0],
      notes: null,
    },
  });

  const enrollMutation = useMutation({
    mutationFn: async (data: EnrollForm) => {
      // Submit to dashboard API
      const res = await apiRequest("POST", "/api/students", data);
      const student = await res.json();

      // Also sync to Google Form / Sheets (fire-and-forget)
      syncToGoogleForm({
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        age: data.age,
        school: data.school,
        classLevel: data.classLevel,
        parentName: data.parentName,
        parentPhone: data.parentPhone,
        parentEmail: data.parentEmail,
        track: data.track,
        format: data.format,
      });

      return student;
    },
    onSuccess: () => {
      setSubmitted(true);
    },
  });

  const onSubmit = (data: EnrollForm) => {
    enrollMutation.mutate(data);
  };

  const nextStep = async () => {
    let valid = false;
    if (step === 1) {
      valid = await form.trigger(["fullName", "email", "phone", "age", "school", "classLevel"]);
    } else if (step === 2) {
      valid = await form.trigger(["parentName", "parentPhone", "parentEmail"]);
    }
    if (valid) setStep((s) => s + 1);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <h2 className="text-lg font-bold mb-2" data-testid="text-success-title">Enrollment Submitted</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Thank you for enrolling in the EDNOV8 AI Mentorship Program. We'll review your application and reach out within 48 hours to confirm your spot and discuss next steps.
            </p>
            <div className="flex flex-col gap-2">
              <WhatsAppEnrollmentLink studentName={form.getValues("fullName")} />
              <Link href="/">
                <Button variant="secondary" className="w-full" data-testid="button-back-home">Back to Home</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Simple nav */}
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
          <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground mb-4 hover:text-foreground transition-colors">
            <ArrowLeft className="w-3 h-3" /> Back to program details
          </Link>
          <h1 className="text-xl font-bold mb-2" data-testid="text-enroll-title">Enroll in EDNOV8 AI</h1>
          <p className="text-sm text-muted-foreground">
            Complete the form below to apply for the mentorship program. All fields are required.
          </p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
                  step >= s
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
                data-testid={`step-indicator-${s}`}
              >
                {step > s ? <CheckCircle2 className="w-4 h-4" /> : s}
              </div>
              {s < 3 && <div className={`w-12 h-0.5 ${step > s ? "bg-primary" : "bg-muted"}`} />}
            </div>
          ))}
          <span className="text-xs text-muted-foreground ml-2">
            {step === 1 ? "Student Info" : step === 2 ? "Parent/Guardian" : "Program Options"}
          </span>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            {/* Step 1: Student info */}
            {step === 1 && (
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Student's Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Adaeze Okonkwo" {...field} data-testid="input-full-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Student Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="student@email.com" {...field} data-testid="input-email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input placeholder="08012345678" {...field} data-testid="input-phone" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="age"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Age</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={13}
                            max={25}
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-age"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="school"
                    render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>School Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Queens College Lagos" {...field} data-testid="input-school" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="classLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Class Level</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-class-level">
                            <SelectValue placeholder="Select class level" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="JSS 3">JSS 3</SelectItem>
                          <SelectItem value="SSS 1">SSS 1</SelectItem>
                          <SelectItem value="SSS 2">SSS 2</SelectItem>
                          <SelectItem value="SSS 3">SSS 3</SelectItem>
                          <SelectItem value="School Leaver">School Leaver</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="pt-2">
                  <Button type="button" onClick={nextStep} className="w-full" data-testid="button-next-step-1">
                    Next: Parent/Guardian Info
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Parent info */}
            {step === 2 && (
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="parentName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Parent/Guardian Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Mrs. Chioma Okonkwo" {...field} data-testid="input-parent-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="parentEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Parent/Guardian Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="parent@email.com" {...field} data-testid="input-parent-email" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="parentPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Parent/Guardian Phone</FormLabel>
                      <FormControl>
                        <Input placeholder="08098765432" {...field} data-testid="input-parent-phone" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="secondary" onClick={() => setStep(1)} className="flex-1" data-testid="button-prev-step-2">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back
                  </Button>
                  <Button type="button" onClick={nextStep} className="flex-1" data-testid="button-next-step-2">
                    Next: Program Options
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Program options + submit */}
            {step === 3 && (
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="track"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Program Track</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-track">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="no-code">No-Code / Entrepreneurship</SelectItem>
                          <SelectItem value="python-ml">Python / Machine Learning (Advanced)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="format"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Delivery Format</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-format">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="online">Fully Online (Zoom/Google Meet)</SelectItem>
                          <SelectItem value="hybrid">Hybrid</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Summary */}
                <Card className="bg-muted/50">
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-sm mb-2">Enrollment Summary</h3>
                    <div className="text-sm space-y-1 text-muted-foreground">
                      <p>Student: {form.watch("fullName") || "—"}</p>
                      <p>Class: {form.watch("classLevel") || "—"} at {form.watch("school") || "—"}</p>
                      <p>Track: {form.watch("track") === "no-code" ? "No-Code / Entrepreneurship" : "Python / ML"}</p>
                      <p>Format: {form.watch("format") === "online" ? "Online" : "Hybrid"}</p>
                    </div>
                  </CardContent>
                </Card>

                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="secondary" onClick={() => setStep(2)} className="flex-1" data-testid="button-prev-step-3">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={enrollMutation.isPending}
                    data-testid="button-submit-enrollment"
                  >
                    {enrollMutation.isPending ? "Submitting..." : "Submit Enrollment"}
                  </Button>
                </div>
                {enrollMutation.isError && (
                  <p className="text-sm text-destructive text-center">
                    Something went wrong. Please try again.
                  </p>
                )}
              </div>
            )}
          </form>
        </Form>
      </div>

      <WhatsAppFloatingButton />
    </div>
  );
}
