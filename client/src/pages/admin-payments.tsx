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
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import type { Student, Payment } from "@shared/schema";
import { CreditCard, CheckCircle2, Clock, DollarSign } from "lucide-react";

export default function AdminPayments() {
  const { toast } = useToast();

  const { data: payments, isLoading } = useQuery<Payment[]>({
    queryKey: ["/api/payments"],
  });

  const { data: students } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const confirmMutation = useMutation({
    mutationFn: async ({ id, reference }: { id: string; reference: string }) => {
      const res = await apiRequest("PATCH", `/api/payments/${id}/status`, {
        status: "paid",
        reference,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({ title: "Payment confirmed" });
    },
  });

  const formatNaira = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getStudentName = (studentId: string) => {
    return students?.find((s) => s.id === studentId)?.fullName || "Unknown";
  };

  const totalPaid = payments?.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0) || 0;
  const totalPending = payments?.filter((p) => p.status === "pending").reduce((s, p) => s + p.amount, 0) || 0;

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <div>
        <h1 className="text-xl font-bold" data-testid="text-payments-title">Payments</h1>
        <p className="text-sm text-muted-foreground">Track program fees and payment status.</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <Card data-testid="card-total-collected">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-sm text-muted-foreground">Collected</span>
              <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
            </div>
            <div className="text-lg font-bold">{formatNaira(totalPaid)}</div>
          </CardContent>
        </Card>
        <Card data-testid="card-pending-amount">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-sm text-muted-foreground">Pending</span>
              <Clock className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div className="text-lg font-bold">{formatNaira(totalPending)}</div>
          </CardContent>
        </Card>
        <Card data-testid="card-total-invoiced" className="col-span-2 lg:col-span-1">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-sm text-muted-foreground">Total Invoiced</span>
              <DollarSign className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="text-lg font-bold">{formatNaira(totalPaid + totalPending)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Payments table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">All Payments</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : payments && payments.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((payment) => (
                    <TableRow key={payment.id} data-testid={`row-payment-${payment.id}`}>
                      <TableCell className="font-medium text-sm">
                        {getStudentName(payment.studentId)}
                      </TableCell>
                      <TableCell className="font-medium text-sm">
                        {formatNaira(payment.amount)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {payment.reference || "—"}
                      </TableCell>
                      <TableCell className="text-sm capitalize text-muted-foreground">
                        {payment.method?.replace("_", " ") || "—"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={payment.status === "paid" ? "default" : "secondary"}
                        >
                          {payment.status === "paid" ? (
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                          ) : (
                            <Clock className="w-3 h-3 mr-1" />
                          )}
                          {payment.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {payment.paidAt || payment.createdAt}
                      </TableCell>
                      <TableCell>
                        {payment.status === "pending" && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              const ref = `EDN-${Date.now().toString(36).toUpperCase()}`;
                              confirmMutation.mutate({ id: payment.id, reference: ref });
                            }}
                            disabled={confirmMutation.isPending}
                            data-testid={`button-confirm-${payment.id}`}
                          >
                            Confirm
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="p-12 text-center">
              <CreditCard className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No payments recorded yet.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
