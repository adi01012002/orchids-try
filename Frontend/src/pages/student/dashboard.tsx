import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Sidebar from "@/components/layout/sidebar";
import { useLocation } from "wouter";
import { Home, IndianRupee, Bell } from "lucide-react";
import { studentApi } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";

export default function StudentDashboard() {
  const [location] = useLocation();
  const { user } = useAuth();

  const { data: bookings = [] } = useQuery({
    queryKey: ["studentBookings", user?.id],
    queryFn: () => studentApi.getBookings(user?.id || ''),
    enabled: !!user?.id,
  });

  const { data: payments = [] } = useQuery({
    queryKey: ["studentPayments", user?.id],
    queryFn: () => studentApi.getPayments(user?.id || ''),
    enabled: !!user?.id,
  });

  const { data: complaints = [] } = useQuery({
    queryKey: ["studentComplaints", user?.id],
    queryFn: () => studentApi.getComplaints(user?.id || ''),
    enabled: !!user?.id,
  });

  const { data: reminders = [] } = useQuery({
    queryKey: ["studentReminders", user?.id],
    queryFn: () => studentApi.getReminders(user?.id || ''),
    enabled: !!user?.id,
  });

  const activeBooking = bookings.find((booking: any) => booking.isActive);
  const pendingPayments = payments.filter((payment: any) => payment.status === "pending");
  const activeComplaints = complaints.filter((complaint: any) => complaint.status !== "resolved");
  const upcomingReminders = reminders.filter((reminder: any) => reminder.status === "pending");

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath={location} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mb-6">
            <h1 data-testid="title-dashboard" className="text-2xl font-bold text-foreground mb-2">Student Dashboard</h1>
            <p className="text-muted-foreground">Welcome back! Here's your current status.</p>
          </div>

          {/* Rent Reminder Alert */}
          {upcomingReminders.length > 0 && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 mb-6">
              <div className="flex items-center space-x-3">
                <Bell className="text-destructive" />
                <div>
                  <div className="font-medium text-foreground">Rent Due Soon</div>
                  <div className="text-sm text-muted-foreground">
                    Your rent of ₹{upcomingReminders[0].amount} is due on {new Date(upcomingReminders[0].dueDate).toDateString()}. Please pay your owner.
                  </div>
                </div>
                <Button data-testid="button-pay-now" className="ml-auto">Pay Now</Button>
              </div>
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Current PG</p>
                    <p data-testid="stat-current-pg" className="text-2xl font-bold text-card-foreground">
                      {activeBooking ? "1" : "0"}
                    </p>
                  </div>
                  <Home className="text-primary text-2xl" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Pending Payments</p>
                    <p data-testid="stat-pending-payments" className="text-2xl font-bold text-card-foreground">
                      {pendingPayments.length}
                    </p>
                  </div>
                  <IndianRupee className="text-chart-2 text-2xl" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">This Month's Rent</p>
                    <p data-testid="stat-monthly-rent" className="text-2xl font-bold text-card-foreground">
                      ₹{pendingPayments[0]?.amount || "0"}
                    </p>
                  </div>
                  <IndianRupee className="text-chart-1 text-2xl" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active Complaints</p>
                    <p data-testid="stat-active-complaints" className="text-2xl font-bold text-card-foreground">
                      {activeComplaints.length}
                    </p>
                  </div>
                  <Bell className="text-destructive text-2xl" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
