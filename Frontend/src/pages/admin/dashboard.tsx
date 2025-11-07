import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Sidebar from "@/components/layout/sidebar";
import { useLocation } from "wouter";
import { Users, Building, AlertTriangle, BarChart3, TrendingUp, TrendingDown } from "lucide-react";

export default function AdminDashboard() {
  const [location, setLocation] = useLocation();

  const { data: allUsers } = useQuery({
    queryKey: ["/api/admin/users"],
    enabled: true,
  });

  const { data: allListings } = useQuery({
    queryKey: ["/api/admin/listings"],
    enabled: true,
  });

  const { data: allComplaints } = useQuery({
    queryKey: ["/api/complaints"],
    enabled: true,
  });

  const totalUsers = allUsers?.length || 0;
  const students = allUsers?.filter((user: any) => user.role === "student").length || 0;
  const owners = allUsers?.filter((user: any) => user.role === "owner").length || 0;
  const activeListings = allListings?.filter((listing: any) => listing.isActive).length || 0;
  const openComplaints = allComplaints?.filter((complaint: any) => complaint.status !== "resolved").length || 0;

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath={location} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mb-6">
            <h1 data-testid="title-dashboard" className="text-2xl font-bold text-foreground mb-2">Admin Dashboard</h1>
            <p className="text-muted-foreground">Platform overview and key metrics.</p>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Users</p>
                    <p data-testid="stat-total-users" className="text-2xl font-bold text-card-foreground">{totalUsers}</p>
                    <p className="text-xs text-chart-2">+12% this month</p>
                  </div>
                  <Users className="text-primary text-2xl" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active PG Listings</p>
                    <p data-testid="stat-active-listings" className="text-2xl font-bold text-card-foreground">{activeListings}</p>
                    <p className="text-xs text-chart-2">+8% this month</p>
                  </div>
                  <Building className="text-chart-2 text-2xl" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Students</p>
                    <p data-testid="stat-students" className="text-2xl font-bold text-card-foreground">{students}</p>
                    <p className="text-xs text-chart-2">+15% this month</p>
                  </div>
                  <BarChart3 className="text-chart-3 text-2xl" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Open Complaints</p>
                    <p data-testid="stat-open-complaints" className="text-2xl font-bold text-card-foreground">{openComplaints}</p>
                    <p className="text-xs text-destructive">Needs attention</p>
                  </div>
                  <AlertTriangle className="text-destructive text-2xl" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts and Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Platform Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-chart-2 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-card-foreground">New PG owner registered</p>
                      <p className="text-xs text-muted-foreground">2 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-chart-2 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-card-foreground">PG listing approved</p>
                      <p className="text-xs text-muted-foreground">4 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-destructive rounded-full mt-2"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-card-foreground">High priority complaint filed</p>
                      <p className="text-xs text-muted-foreground">6 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-card-foreground">Student account verified</p>
                      <p className="text-xs text-muted-foreground">8 hours ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Platform Statistics */}
            <Card>
              <CardHeader>
                <CardTitle>Platform Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">User Growth Rate</span>
                    <div className="flex items-center space-x-1 text-chart-2">
                      <TrendingUp className="w-4 h-4" />
                      <span className="font-medium">+12%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">PG Listing Growth</span>
                    <div className="flex items-center space-x-1 text-chart-2">
                      <TrendingUp className="w-4 h-4" />
                      <span className="font-medium">+8%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Complaint Resolution Rate</span>
                    <div className="flex items-center space-x-1 text-chart-2">
                      <TrendingUp className="w-4 h-4" />
                      <span className="font-medium">94%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Platform Uptime</span>
                    <div className="flex items-center space-x-1 text-chart-2">
                      <span className="font-medium">99.9%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Button
                    data-testid="button-manage-users"
                    variant="outline"
                    className="h-20 flex-col"
                    onClick={() => setLocation("/admin/users")}
                  >
                    <Users className="text-primary text-xl mb-2" />
                    <span className="text-sm">Manage Users</span>
                  </Button>
                  
                  <Button
                    data-testid="button-review-listings"
                    variant="outline"
                    className="h-20 flex-col"
                    onClick={() => setLocation("/admin/listings")}
                  >
                    <Building className="text-chart-2 text-xl mb-2" />
                    <span className="text-sm">Review Listings</span>
                  </Button>
                  
                  <Button
                    data-testid="button-handle-complaints"
                    variant="outline"
                    className="h-20 flex-col"
                    onClick={() => setLocation("/admin/complaints")}
                  >
                    <AlertTriangle className="text-destructive text-xl mb-2" />
                    <span className="text-sm">Handle Complaints</span>
                  </Button>
                  
                  <Button
                    data-testid="button-view-reports"
                    variant="outline"
                    className="h-20 flex-col"
                    onClick={() => setLocation("/admin/reports")}
                  >
                    <BarChart3 className="text-chart-3 text-xl mb-2" />
                    <span className="text-sm">View Reports</span>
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
