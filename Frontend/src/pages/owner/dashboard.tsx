import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Sidebar from "@/components/layout/sidebar";
import { useLocation } from "wouter";
import { getAuthHeaders } from "@/lib/auth";
import { Building, Users, IndianRupee, Clock, Plus, UserPlus, BarChart3 } from "lucide-react";

export default function OwnerDashboard() {
  const [location, setLocation] = useLocation();

  const { data: listings } = useQuery({
    queryKey: ["/api/pg-listings/owner"],
    enabled: true,
  });

  const { data: requests } = useQuery({
    queryKey: ["/api/requests/owner"],
    enabled: true,
  });

  const { data: bookings } = useQuery({
    queryKey: ["/api/bookings/owner"],
    enabled: true,
  });

  const { data: payments } = useQuery({
    queryKey: ["/api/payments/owner"],
    enabled: true,
  });

  const { data: complaints } = useQuery({
    queryKey: ["/api/complaints/owner"],
    enabled: true,
  });

  const pendingRequests = requests?.filter((req: any) => req.status === "pending") || [];
  const activeBookings = bookings?.filter((booking: any) => booking.isActive) || [];
  const monthlyRevenue = payments?.reduce((sum: number, payment: any) => {
    if (payment.status === "paid") {
      return sum + parseFloat(payment.amount);
    }
    return sum;
  }, 0) || 0;
  const activeComplaints = complaints?.filter((complaint: any) => complaint.status !== "resolved") || [];

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath={location} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mb-6">
            <h1 data-testid="title-dashboard" className="text-2xl font-bold text-foreground mb-2">Owner Dashboard</h1>
            <p className="text-muted-foreground">Overview of your PG business operations.</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total PGs</p>
                    <p data-testid="stat-total-pgs" className="text-2xl font-bold text-card-foreground">
                      {listings?.length || 0}
                    </p>
                  </div>
                  <Building className="text-chart-2 text-2xl" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Current Tenants</p>
                    <p data-testid="stat-current-tenants" className="text-2xl font-bold text-card-foreground">
                      {activeBookings.length}
                    </p>
                  </div>
                  <Users className="text-primary text-2xl" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Monthly Revenue</p>
                    <p data-testid="stat-monthly-revenue" className="text-2xl font-bold text-card-foreground">
                      ₹{monthlyRevenue.toLocaleString()}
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
                    <p className="text-sm text-muted-foreground">Pending Requests</p>
                    <p data-testid="stat-pending-requests" className="text-2xl font-bold text-card-foreground">
                      {pendingRequests.length}
                    </p>
                  </div>
                  <Clock className="text-chart-3 text-2xl" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity and Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {requests?.slice(0, 3).map((request: any) => (
                    <div key={request.id} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-chart-2 rounded-full mt-2"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-card-foreground">
                          New request from student
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(request.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                  
                  {payments?.slice(0, 2).map((payment: any) => (
                    <div key={payment.id} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-chart-2 rounded-full mt-2"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-card-foreground">
                          Payment recorded - ₹{payment.amount}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(payment.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}

                  {activeComplaints.slice(0, 2).map((complaint: any) => (
                    <div key={complaint.id} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-destructive rounded-full mt-2"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-card-foreground">
                          New complaint: {complaint.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(complaint.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}

                  {(!requests?.length && !payments?.length && !complaints?.length) && (
                    <p className="text-sm text-muted-foreground">No recent activity</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <Button
                    data-testid="button-add-pg"
                    variant="outline"
                    className="h-20 flex-col"
                    onClick={() => setLocation("/owner/listings")}
                  >
                    <Plus className="text-primary text-xl mb-2" />
                    <span className="text-sm font-medium">Add New PG</span>
                  </Button>
                  
                  <Button
                    data-testid="button-add-tenant"
                    variant="outline"
                    className="h-20 flex-col"
                    onClick={() => setLocation("/owner/tenants")}
                  >
                    <UserPlus className="text-chart-2 text-xl mb-2" />
                    <span className="text-sm font-medium">Add Tenant</span>
                  </Button>
                  
                  <Button
                    data-testid="button-record-payment"
                    variant="outline"
                    className="h-20 flex-col"
                    onClick={() => setLocation("/owner/payments")}
                  >
                    <IndianRupee className="text-chart-2 text-xl mb-2" />
                    <span className="text-sm font-medium">Record Payment</span>
                  </Button>
                  
                  <Button
                    data-testid="button-view-reports"
                    variant="outline"
                    className="h-20 flex-col"
                  >
                    <BarChart3 className="text-chart-3 text-xl mb-2" />
                    <span className="text-sm font-medium">View Reports</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
