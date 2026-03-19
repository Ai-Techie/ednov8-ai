import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Users,
  CreditCard,
  BookOpen,
  Clock,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import type { Student, Payment } from "@shared/schema";

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<{
    totalStudents: number;
    activeStudents: number;
    pendingEnrollments: number;
    totalRevenue: number;
    pendingPayments: number;
    totalSessions: number;
  }>({
    queryKey: ["/api/stats"],
  });

  const { data: students } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const { data: payments } = useQuery<Payment[]>({
    queryKey: ["/api/payments"],
  });

  const formatNaira = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <div>
        <h1 className="text-xl font-bold" data-testid="text-dashboard-title">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Overview of your EDNOV8 AI Mentorship Program.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statsLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))
        ) : stats ? (
          <>
            <Card data-testid="card-total-students">
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-sm text-muted-foreground">Total Students</span>
                  <Users className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="text-lg font-bold">{stats.totalStudents}</div>
              </CardContent>
            </Card>
            <Card data-testid="card-active-students">
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-sm text-muted-foreground">Active</span>
                  <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
                </div>
                <div className="text-lg font-bold">{stats.activeStudents}</div>
              </CardContent>
            </Card>
            <Card data-testid="card-pending-enrollments">
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-sm text-muted-foreground">Pending</span>
                  <Clock className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div className="text-lg font-bold">{stats.pendingEnrollments}</div>
              </CardContent>
            </Card>
            <Card data-testid="card-revenue">
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-sm text-muted-foreground">Revenue</span>
                  <CreditCard className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="text-lg font-bold">{formatNaira(stats.totalRevenue)}</div>
              </CardContent>
            </Card>
            <Card data-testid="card-pending-payments">
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-sm text-muted-foreground">Pending Payments</span>
                  <AlertCircle className="w-4 h-4 text-orange-500" />
                </div>
                <div className="text-lg font-bold">{stats.pendingPayments}</div>
              </CardContent>
            </Card>
            <Card data-testid="card-total-sessions">
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-sm text-muted-foreground">Sessions</span>
                  <BookOpen className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="text-lg font-bold">{stats.totalSessions}</div>
              </CardContent>
            </Card>
          </>
        ) : null}
      </div>

      {/* Recent Students and Payments side by side */}
      <div className="grid lg:grid-cols-2 gap-4">
        {/* Recent Students */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Recent Students</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {students && students.length > 0 ? (
              <div className="divide-y divide-border">
                {students.slice(0, 5).map((student) => (
                  <div
                    key={student.id}
                    className="px-4 py-3 flex items-center justify-between gap-3"
                    data-testid={`row-student-${student.id}`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{student.fullName}</p>
                      <p className="text-xs text-muted-foreground">{student.school} · {student.classLevel}</p>
                    </div>
                    <Badge
                      variant={
                        student.status === "active" ? "default" :
                        student.status === "pending" ? "secondary" : "outline"
                      }
                    >
                      {student.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-sm text-muted-foreground">
                No students enrolled yet.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Payments */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Recent Payments</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {payments && payments.length > 0 ? (
              <div className="divide-y divide-border">
                {payments.slice(0, 5).map((payment) => {
                  const student = students?.find((s) => s.id === payment.studentId);
                  return (
                    <div
                      key={payment.id}
                      className="px-4 py-3 flex items-center justify-between gap-3"
                      data-testid={`row-payment-${payment.id}`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{student?.fullName || "Unknown"}</p>
                        <p className="text-xs text-muted-foreground">
                          {payment.reference || "No reference"} · {payment.createdAt}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-medium">{formatNaira(payment.amount)}</p>
                        <Badge
                          variant={payment.status === "paid" ? "default" : "secondary"}
                          className="text-xs"
                        >
                          {payment.status}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-6 text-center text-sm text-muted-foreground">
                No payments recorded yet.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
