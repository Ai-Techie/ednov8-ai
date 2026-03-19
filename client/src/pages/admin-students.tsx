import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import type { Student } from "@shared/schema";
import { CheckCircle2, Clock, XCircle, Users } from "lucide-react";

export default function AdminStudents() {
  const { toast } = useToast();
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
        <Badge variant="secondary">
          <Users className="w-3 h-3 mr-1" />
          {students?.length || 0} total
        </Badge>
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
