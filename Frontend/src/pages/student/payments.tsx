import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Sidebar from "@/components/layout/sidebar";
import { useLocation } from "wouter";
import { getAuthHeaders } from "@/lib/auth";
import { Calendar, IndianRupee, Download, AlertTriangle, Clock } from "lucide-react";

export default function StudentPayments() {
  const [location] = useLocation();

  const { data: payments } = useQuery({
    queryKey: ["/api/payments/student"],
    enabled: true,
  });

  const { data: reminders } = useQuery({
    queryKey: ["/api/reminders/student"],
    enabled: true,
  });

  const pendingPayments = payments?.filter((payment: any) => payment.status === "pending") || [];
  const paidPayments = payments?.filter((payment: any) => payment.status === "paid") || [];
  const overduePayments = payments?.filter((payment: any) => payment.status === "overdue") || [];

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "bg-chart-3/10 text-chart-3",
      paid: "bg-chart-2/10 text-chart-2",
      overdue: "bg-destructive/10 text-destructive",
    };
    return variants[status as keyof typeof variants] || variants.pending;
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath={location} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mb-6">
            <h1 data-testid="title-payments" className="text-2xl font-bold text-foreground mb-2">Payments & Reminders</h1>
            <p className="text-muted-foreground">Track your rent payments and upcoming dues.</p>
          </div>

          {/* Payment Reminders */}
          {reminders?.length > 0 && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Bell className="w-5 h-5 mr-2" />
                  Rent Reminders
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {reminders.map((reminder: any) => (
                    <div key={reminder.id} className={`flex items-center justify-between p-4 rounded-lg border ${
                      new Date(reminder.dueDate) < new Date() 
                        ? "bg-destructive/10 border-destructive/20" 
                        : "bg-accent/50 border-border"
                    }`}>
                      <div className="flex items-center space-x-3">
                        {new Date(reminder.dueDate) < new Date() ? (
                          <AlertTriangle className="text-destructive" />
                        ) : (
                          <Clock className="text-muted-foreground" />
                        )}
                        <div>
                          <div className="font-medium text-foreground">
                            {new Date(reminder.dueDate).toLocaleDateString("en-US", { month: "long", year: "numeric" })} Rent
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Due on {new Date(reminder.dueDate).toDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div data-testid={`reminder-amount-${reminder.id}`} className="font-bold text-foreground">
                          ₹{reminder.amount}
                        </div>
                        <div className="text-xs text-destructive">
                          {new Date(reminder.dueDate) < new Date() && "Overdue"}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Payment History */}
          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {payments?.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Amount</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Mode</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Receipt</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {payments.map((payment: any) => (
                        <tr key={payment.id} data-testid={`payment-row-${payment.id}`}>
                          <td className="p-4 text-card-foreground">
                            {payment.paidDate 
                              ? new Date(payment.paidDate).toLocaleDateString()
                              : new Date(payment.dueDate).toLocaleDateString()
                            }
                          </td>
                          <td className="p-4 font-medium text-card-foreground">₹{payment.amount}</td>
                          <td className="p-4 text-muted-foreground capitalize">{payment.mode}</td>
                          <td className="p-4">
                            <Badge 
                              data-testid={`payment-status-${payment.id}`}
                              className={getStatusBadge(payment.status)}
                            >
                              {payment.status}
                            </Badge>
                          </td>
                          <td className="p-4">
                            {payment.status === "paid" ? (
                              <Button
                                data-testid={`button-download-${payment.id}`}
                                variant="outline"
                                size="sm"
                              >
                                <Download className="w-4 h-4 mr-1" />
                                Download
                              </Button>
                            ) : (
                              <span className="text-muted-foreground text-sm">N/A</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground">
                  <IndianRupee className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg mb-2">No payment history</p>
                  <p className="text-sm">Payment records will appear here once you start making payments.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
