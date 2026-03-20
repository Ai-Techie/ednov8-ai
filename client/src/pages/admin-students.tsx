import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { syncToGoogleForm } from "@/lib/google-form-sync";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Student } from "@shared/schema";
import { CheckCircle2, Clock, XCircle, Users, Plus } from "lucide-react";

const addStudentSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(10, "Valid phone number required"),
  age: z.number().min(13, "Must be at least 13").max(25, "Max age 25"),
  school: z.string().min(2, "School name is required"),
  classLevel: z.string().min(1, "Select a class level"),
  parentName: z.string().min(2, "Parent/guardian name is required"),
  parentPhone: z.string().min(10, "Valid phone number required"),
  parentEmail: z.string().email("Valid parent email required"),
  track: z.string().default("no-code"),
  format: z.string().default("online"),
});

type AddStudentForm = z.infer<typeof addStudentSchema>;

export default function AdminStudents() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: students, isLoading } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await apiRequest("PATCH", `/api/students/${id}/status`, { status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({ title: "Student status updated" });
    },
  });

  const form = useForm<AddStudentForm>({
    resolver: zodResolver(addStudentSchema),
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
    },
  });

  const addMutation = useMutation({
    mutationFn: async (data: AddStudentForm) => {
      const payload = {
        ...data,
        status: "pending",
        enrolledAt: new Date().toISOString().split("T")[0],
        notes: null,
      };

      // Submit to dashboard API
      const res = await apiRequest("POST", "/api/students", payload);
      const student = await res.json();

      // Also sync to Google Sheets via Google Form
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
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({ title: "Student added", description: "Also synced to Google Sheets." });
      setDialogOpen(false);
      form.reset();
    },
  });

  const statusIcon = (status: string) => {
    switch (status) {
      case "active": return <CheckCircle2 className="w-3 h-3 text-green-600 dark:text-green-400" />;
      case "pending": return <Clock className="w-3 h-3 text-yellow-600 dark:text-yellow-400" />;
      case "completed": return <CheckCircle2 className="w-3 h-3 text-blue-600 dark:text-blue-400" />;
      case "withdrawn": return <XCircle className="w-3 h-3 text-red-500" />;
      default: return null;
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-bold" data-testid="text-students-title">Students</h1>
          <p className="text-sm text-muted-foreground">Manage enrolled students and their status.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary">
            <Users className="w-3 h-3 mr-1" />
            {students?.length || 0} total
          </Badge>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" data-testid="button-add-student">
                <Plus className="w-4 h-4 mr-1" /> Add Student
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Student</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit((data) => addMutation.mutate(data))} className="space-y-3">
                  <FormField control={form.control} name="fullName" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Student's Full Name</FormLabel>
                      <FormControl><Input placeholder="e.g. Adaeze Okonkwo" {...field} data-testid="input-add-full-name" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <div className="grid grid-cols-2 gap-3">
                    <FormField control={form.control} name="email" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Student Email</FormLabel>
                        <FormControl><Input type="email" placeholder="student@email.com" {...field} data-testid="input-add-email" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="phone" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl><Input placeholder="08012345678" {...field} data-testid="input-add-phone" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <FormField control={form.control} name="age" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Age</FormLabel>
                        <FormControl>
                          <Input type="number" min={13} max={25} {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-add-age" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="school" render={({ field }) => (
                      <FormItem className="col-span-2">
                        <FormLabel>School Name</FormLabel>
                        <FormControl><Input placeholder="e.g. Queens College Lagos" {...field} data-testid="input-add-school" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <FormField control={form.control} name="classLevel" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Class Level</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-add-class-level"><SelectValue placeholder="Select class level" /></SelectTrigger>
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
                  )} />

                  <div className="border-t pt-3 mt-3">
                    <p className="text-xs font-semibold text-muted-foreground mb-3">PARENT / GUARDIAN</p>
                  </div>

                  <FormField control={form.control} name="parentName" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Parent/Guardian Name</FormLabel>
                      <FormControl><Input placeholder="e.g. Mrs. Chioma Okonkwo" {...field} data-testid="input-add-parent-name" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <div className="grid grid-cols-2 gap-3">
                    <FormField control={form.control} name="parentEmail" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Parent Email</FormLabel>
                        <FormControl><Input type="email" placeholder="parent@email.com" {...field} data-testid="input-add-parent-email" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="parentPhone" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Parent Phone</FormLabel>
                        <FormControl><Input placeholder="08098765432" {...field} data-testid="input-add-parent-phone" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>

                  <div className="border-t pt-3 mt-3">
                    <p className="text-xs font-semibold text-muted-foreground mb-3">PROGRAM OPTIONS</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <FormField control={form.control} name="track" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Track</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-add-track"><SelectValue /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="no-code">No-Code</SelectItem>
                            <SelectItem value="python-ml">Python / ML</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="format" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Format</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-add-format"><SelectValue /></SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="online">Online</SelectItem>
                            <SelectItem value="hybrid">Hybrid</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>

                  <div className="pt-2">
                    <Button type="submit" className="w-full" disabled={addMutation.isPending} data-testid="button-submit-add-student">
                      {addMutation.isPending ? "Adding..." : "Add Student"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : students && students.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>School</TableHead>
                    <TableHead>Class</TableHead>
                    <TableHead>Track</TableHead>
                    <TableHead>Format</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Enrolled</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((student) => (
                    <TableRow key={student.id} data-testid={`row-student-${student.id}`}>
                      <TableCell>
                        <div>
                          <p className="font-medium text-sm">{student.fullName}</p>
                          <p className="text-xs text-muted-foreground">{student.email}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{student.school}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{student.classLevel}</Badge>
                      </TableCell>
                      <TableCell className="text-sm capitalize">
                        {student.track === "no-code" ? "No-Code" : "Python/ML"}
                      </TableCell>
                      <TableCell className="text-sm capitalize">{student.format}</TableCell>
                      <TableCell>
                        <Select
                          value={student.status}
                          onValueChange={(status) =>
                            statusMutation.mutate({ id: student.id, status })
                          }
                        >
                          <SelectTrigger className="w-28" data-testid={`select-status-${student.id}`}>
                            <div className="flex items-center gap-1.5">
                              {statusIcon(student.status)}
                              <SelectValue />
                            </div>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="withdrawn">Withdrawn</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {student.enrolledAt}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="p-12 text-center">
              <Users className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No students enrolled yet.</p>
              <p className="text-xs text-muted-foreground mt-1">Share the enrollment form to get started.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Parent/Guardian Info */}
      {students && students.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Parent/Guardian Contacts</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Parent/Guardian</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium text-sm">{student.fullName}</TableCell>
                      <TableCell className="text-sm">{student.parentName}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{student.parentEmail}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{student.parentPhone}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
