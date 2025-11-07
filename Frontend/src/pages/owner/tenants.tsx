import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import Sidebar from "@/components/layout/sidebar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useLocation } from "wouter";
import { getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { UserPlus, Phone, Calendar, IndianRupee, AlertCircle } from "lucide-react";

export default function OwnerTenants() {
  const [location] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: bookings, isLoading } = useQuery({
    queryKey: ["/api/bookings/owner"],
    enabled: true,
  });

  const { data: listings } = useQuery({
    queryKey: ["/api/pg-listings/owner"],
    enabled: true,
  });

  const { data: payments } = useQuery({
    queryKey: ["/api/payments/owner"],
    enabled: true,
  });

  const activeBookings = bookings?.filter((booking: any) => booking.isActive) || [];

  const getTenantPaymentStatus = (studentId: string) => {
    const tenantPayments = payments?.filter((payment: any) => payment.studentId === studentId) || [];
    const pendingPayments = tenantPayments.filter((payment: any) => payment.status === "pending");
    const overduePayments = tenantPayments.filter((payment: any) => payment.status === "overdue");
    
    if (overduePayments.length > 0) return { status: "overdue", count: overduePayments.length };
    if (pendingPayments.length > 0) return { status: "pending", count: pendingPayments.length };
    return { status: "paid", count: 0 };
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      paid: "bg-chart-2/10 text-chart-2",
      pending: "bg-chart-3/10 text-chart-3",
      overdue: "bg-destructive/10 text-destructive",
    };
    return variants[status as keyof typeof variants] || variants.paid;
  };

  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase();
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath={location} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 data-testid="title-tenants" className="text-2xl font-bold text-foreground mb-2">Tenant Management</h1>
              <p className="text-muted-foreground">Manage your current tenants and their details.</p>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-tenant">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Add Tenant Manually
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Tenant Manually</DialogTitle>
                </DialogHeader>
                <div className="p-4 text-center text-muted-foreground">
                  <p>Manual tenant addition would require additional user creation logic.</p>
                  <p className="text-sm mt-2">Typically tenants are added through the request approval process.</p>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {isLoading ? (
            <div data-testid="loading-tenants" className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-muted-foreground">Loading tenants...</p>
            </div>
          ) : activeBookings?.length ? (
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-4 font-medium text-muted-foreground">Tenant</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">PG</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Room</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Move-in Date</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Payment Status</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {activeBookings.map((booking: any) => {
                        const paymentStatus = getTenantPaymentStatus(booking.studentId);
                        return (
                          <tr key={booking.id} data-testid={`tenant-row-${booking.id}`}>
                            <td className="p-4">
                              <div className="flex items-center space-x-3">
                                <Avatar className="w-8 h-8">
                                  <AvatarFallback>
                                    {getInitials("Tenant Name")}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <div data-testid={`tenant-name-${booking.id}`} className="font-medium text-card-foreground">
                                    Tenant User
                                  </div>
                                  <div className="text-sm text-muted-foreground flex items-center">
                                    <Phone className="w-3 h-3 mr-1" />
                                    +91 9876543210
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="p-4 text-card-foreground">PG Property</td>
                            <td className="p-4 text-muted-foreground">{booking.room || "N/A"}</td>
                            <td className="p-4 text-muted-foreground">
                              {booking.moveInDate 
                                ? new Date(booking.moveInDate).toLocaleDateString()
                                : "N/A"}
                            </td>
                            <td className="p-4">
                              <Badge 
                                data-testid={`payment-status-${booking.id}`}
                                className={getStatusBadge(paymentStatus.status)}
                              >
                                {paymentStatus.status}
                                {paymentStatus.count > 0 && ` (${paymentStatus.count})`}
                              </Badge>
                            </td>
                            <td className="p-4">
                              <div className="flex space-x-2">
                                <Button
                                  data-testid={`button-record-payment-${booking.id}`}
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setLocation("/owner/payments")}
                                >
                                  <IndianRupee className="w-4 h-4 mr-1" />
                                  Record Payment
                                </Button>
                                {paymentStatus.status === "overdue" && (
                                  <Button
                                    data-testid={`button-send-reminder-${booking.id}`}
                                    variant="outline"
                                    size="sm"
                                    className="text-chart-3"
                                  >
                                    Send Reminder
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="text-muted-foreground">
                  <UserPlus className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg mb-2">No tenants yet</p>
                  <p className="text-sm">Tenants will appear here when students join your PGs.</p>
                  <Button data-testid="button-view-requests" className="mt-4" onClick={() => setLocation("/owner/requests")}>
                    View Pending Requests
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
