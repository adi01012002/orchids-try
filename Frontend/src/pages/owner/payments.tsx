import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import Sidebar from "@/components/layout/sidebar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useLocation } from "wouter";
import { getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Plus, IndianRupee, Download, CheckCircle, Clock, AlertTriangle } from "lucide-react";

export default function OwnerPayments() {
  const [location] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    bookingId: "",
    studentId: "",
    amount: "",
    mode: "",
    dueDate: "",
    description: "",
  });

  const { data: payments, isLoading } = useQuery({
    queryKey: ["/api/payments/owner"],
    enabled: true,
  });

  const { data: bookings } = useQuery({
    queryKey: ["/api/bookings/owner"],
    enabled: true,
  });

  const recordPaymentMutation = useMutation({
    mutationFn: async (paymentData: any) => {
      const response = await fetch("/api/payments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify(paymentData),
      });
      if (!response.ok) throw new Error("Failed to record payment");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payments/owner"] });
      setIsDialogOpen(false);
      setPaymentForm({
        bookingId: "",
        studentId: "",
        amount: "",
        mode: "",
        dueDate: "",
        description: "",
      });
      toast({
        title: "Success",
        description: "Payment recorded successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to record payment",
        variant: "destructive",
      });
    },
  });

  const updatePaymentStatusMutation = useMutation({
    mutationFn: async ({ paymentId, status }: { paymentId: string; status: string }) => {
      const response = await fetch(`/api/payments/${paymentId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("Failed to update payment status");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payments/owner"] });
      toast({
        title: "Success",
        description: "Payment status updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update payment status",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = {
      ...paymentForm,
      amount: parseFloat(paymentForm.amount),
      dueDate: new Date(paymentForm.dueDate).toISOString(),
    };
    recordPaymentMutation.mutate(formData);
  };

  const handleInputChange = (field: string, value: string) => {
    setPaymentForm(prev => ({ ...prev, [field]: value }));
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "bg-chart-3/10 text-chart-3",
      paid: "bg-chart-2/10 text-chart-2",
      overdue: "bg-destructive/10 text-destructive",
    };
    return variants[status as keyof typeof variants] || variants.pending;
  };

  const thisMonthPayments = payments?.filter((payment: any) => {
    const paymentDate = new Date(payment.createdAt);
    const now = new Date();
    return paymentDate.getMonth() === now.getMonth() && paymentDate.getFullYear() === now.getFullYear();
  }) || [];

  const collectedAmount = thisMonthPayments
    .filter((payment: any) => payment.status === "paid")
    .reduce((sum: number, payment: any) => sum + parseFloat(payment.amount), 0);

  const outstandingAmount = payments
    ?.filter((payment: any) => payment.status === "pending")
    .reduce((sum: number, payment: any) => sum + parseFloat(payment.amount), 0) || 0;

  const overdueAmount = payments
    ?.filter((payment: any) => payment.status === "overdue")
    .reduce((sum: number, payment: any) => sum + parseFloat(payment.amount), 0) || 0;

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath={location} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 data-testid="title-payments" className="text-2xl font-bold text-foreground mb-2">Payment Management</h1>
              <p className="text-muted-foreground">Record and track tenant payments.</p>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-record-payment">
                  <Plus className="w-4 h-4 mr-2" />
                  Record Payment
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Record New Payment</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="studentId">Tenant</Label>
                    <Select value={paymentForm.studentId} onValueChange={(value) => handleInputChange("studentId", value)}>
                      <SelectTrigger data-testid="select-student">
                        <SelectValue placeholder="Select tenant" />
                      </SelectTrigger>
                      <SelectContent>
                        {bookings?.map((booking: any) => (
                          <SelectItem key={booking.id} value={booking.studentId}>
                            Tenant - {booking.room || "No room"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="amount">Amount (₹)</Label>
                    <Input
                      id="amount"
                      data-testid="input-amount"
                      type="number"
                      value={paymentForm.amount}
                      onChange={(e) => handleInputChange("amount", e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="mode">Payment Mode</Label>
                    <Select value={paymentForm.mode} onValueChange={(value) => handleInputChange("mode", value)}>
                      <SelectTrigger data-testid="select-mode">
                        <SelectValue placeholder="Select payment mode" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">Cash</SelectItem>
                        <SelectItem value="upi">UPI</SelectItem>
                        <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="dueDate">Due Date</Label>
                    <Input
                      id="dueDate"
                      data-testid="input-due-date"
                      type="date"
                      value={paymentForm.dueDate}
                      onChange={(e) => handleInputChange("dueDate", e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      data-testid="input-description"
                      placeholder="e.g., Monthly rent for January 2024"
                      value={paymentForm.description}
                      onChange={(e) => handleInputChange("description", e.target.value)}
                    />
                  </div>

                  <Button 
                    data-testid="button-submit-payment"
                    type="submit" 
                    className="w-full"
                    disabled={recordPaymentMutation.isPending}
                  >
                    {recordPaymentMutation.isPending ? "Recording..." : "Record Payment"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Payment Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">This Month Collected</p>
                    <p data-testid="stat-collected" className="text-2xl font-bold text-card-foreground">
                      ₹{collectedAmount.toLocaleString()}
                    </p>
                  </div>
                  <CheckCircle className="text-chart-2 text-2xl" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Outstanding Amount</p>
                    <p data-testid="stat-outstanding" className="text-2xl font-bold text-card-foreground">
                      ₹{outstandingAmount.toLocaleString()}
                    </p>
                  </div>
                  <Clock className="text-chart-3 text-2xl" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Overdue Payments</p>
                    <p data-testid="stat-overdue" className="text-2xl font-bold text-card-foreground">
                      ₹{overdueAmount.toLocaleString()}
                    </p>
                  </div>
                  <AlertTriangle className="text-destructive text-2xl" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payment History */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Payments</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div data-testid="loading-payments" className="p-8 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                  <p className="mt-4 text-muted-foreground">Loading payments...</p>
                </div>
              ) : payments?.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-4 font-medium text-muted-foreground">Tenant</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Amount</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Mode</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Due Date</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {payments.map((payment: any) => (
                        <tr key={payment.id} data-testid={`payment-row-${payment.id}`}>
                          <td className="p-4 font-medium text-card-foreground">Tenant User</td>
                          <td className="p-4 font-medium text-card-foreground">₹{payment.amount}</td>
                          <td className="p-4 text-muted-foreground capitalize">{payment.mode.replace("_", " ")}</td>
                          <td className="p-4 text-muted-foreground">
                            {new Date(payment.dueDate).toLocaleDateString()}
                          </td>
                          <td className="p-4">
                            <Badge 
                              data-testid={`payment-status-${payment.id}`}
                              className={getStatusBadge(payment.status)}
                            >
                              {payment.status}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className="flex space-x-2">
                              {payment.status === "pending" && (
                                <Button
                                  data-testid={`button-mark-paid-${payment.id}`}
                                  variant="outline"
                                  size="sm"
                                  onClick={() => updatePaymentStatusMutation.mutate({ paymentId: payment.id, status: "paid" })}
                                  disabled={updatePaymentStatusMutation.isPending}
                                >
                                  Mark Paid
                                </Button>
                              )}
                              {payment.status === "paid" && (
                                <Button
                                  data-testid={`button-receipt-${payment.id}`}
                                  variant="outline"
                                  size="sm"
                                >
                                  <Download className="w-4 h-4 mr-1" />
                                  Receipt
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground">
                  <IndianRupee className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg mb-2">No payment records</p>
                  <p className="text-sm">Start recording tenant payments to track your income.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
