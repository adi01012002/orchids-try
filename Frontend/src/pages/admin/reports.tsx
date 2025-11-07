import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Sidebar from "@/components/layout/sidebar";
import { useLocation } from "wouter";
import { useState } from "react";
import { Download, TrendingUp, TrendingDown, Users, Building, AlertTriangle, IndianRupee, Calendar } from "lucide-react";

export default function AdminReports() {
  const [location] = useLocation();
  const [timeRange, setTimeRange] = useState("30d");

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

  // Calculate metrics
  const totalUsers = allUsers?.length || 0;
  const students = allUsers?.filter((user: any) => user.role === "student").length || 0;
  const owners = allUsers?.filter((user: any) => user.role === "owner").length || 0;
  const activeListings = allListings?.filter((listing: any) => listing.isActive).length || 0;
  const totalComplaints = allComplaints?.length || 0;
  const resolvedComplaints = allComplaints?.filter((complaint: any) => complaint.status === "resolved").length || 0;
  const resolutionRate = totalComplaints > 0 ? Math.round((resolvedComplaints / totalComplaints) * 100) : 0;

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath={location} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 data-testid="title-reports" className="text-2xl font-bold text-foreground mb-2">Analytics & Reports</h1>
              <p className="text-muted-foreground">Platform insights and performance metrics.</p>
            </div>
            <div className="flex items-center space-x-4">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger data-testid="select-time-range" className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 90 days</SelectItem>
                  <SelectItem value="1y">Last year</SelectItem>
                </SelectContent>
              </Select>
              <Button data-testid="button-export" variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Export Report
              </Button>
            </div>
          </div>

          {/* Overview Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Platform Growth</p>
                    <p data-testid="metric-growth" className="text-2xl font-bold text-card-foreground">+18.2%</p>
                    <p className="text-xs text-chart-2 flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      vs last month
                    </p>
                  </div>
                  <TrendingUp className="text-chart-2 text-2xl" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">User Satisfaction</p>
                    <p data-testid="metric-satisfaction" className="text-2xl font-bold text-card-foreground">94.3%</p>
                    <p className="text-xs text-chart-2 flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      +2.1% increase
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
                    <p className="text-sm text-muted-foreground">Resolution Rate</p>
                    <p data-testid="metric-resolution" className="text-2xl font-bold text-card-foreground">{resolutionRate}%</p>
                    <p className="text-xs text-chart-2 flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      +5.2% this month
                    </p>
                  </div>
                  <AlertTriangle className="text-chart-2 text-2xl" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Revenue Growth</p>
                    <p data-testid="metric-revenue" className="text-2xl font-bold text-card-foreground">+24.7%</p>
                    <p className="text-xs text-chart-2 flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      vs last quarter
                    </p>
                  </div>
                  <IndianRupee className="text-chart-2 text-2xl" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* User Analytics */}
            <Card>
              <CardHeader>
                <CardTitle>User Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total Users</span>
                    <span data-testid="analytics-total-users" className="font-semibold">{totalUsers}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Students</span>
                    <div className="flex items-center space-x-2">
                      <span data-testid="analytics-students" className="font-semibold">{students}</span>
                      <span className="text-xs text-muted-foreground">({Math.round((students/totalUsers)*100)}%)</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">PG Owners</span>
                    <div className="flex items-center space-x-2">
                      <span data-testid="analytics-owners" className="font-semibold">{owners}</span>
                      <span className="text-xs text-muted-foreground">({Math.round((owners/totalUsers)*100)}%)</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">New Users (30d)</span>
                    <div className="flex items-center space-x-1 text-chart-2">
                      <TrendingUp className="w-3 h-3" />
                      <span className="font-semibold">+127</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Active Users (7d)</span>
                    <span className="font-semibold">{Math.round(totalUsers * 0.68)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* PG Listings Analytics */}
            <Card>
              <CardHeader>
                <CardTitle>PG Listings Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total Listings</span>
                    <span data-testid="analytics-total-listings" className="font-semibold">{allListings?.length || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Active Listings</span>
                    <div className="flex items-center space-x-2">
                      <span data-testid="analytics-active-listings" className="font-semibold">{activeListings}</span>
                      <span className="text-xs text-muted-foreground">
                        ({Math.round((activeListings/(allListings?.length || 1))*100)}%)
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">New Listings (30d)</span>
                    <div className="flex items-center space-x-1 text-chart-2">
                      <TrendingUp className="w-3 h-3" />
                      <span className="font-semibold">+23</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Average Occupancy</span>
                    <span className="font-semibold">78%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Avg. Response Time</span>
                    <span className="font-semibold">2.4 hours</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Financial Reports */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-card-foreground">₹2,45,680</p>
                    <p className="text-sm text-muted-foreground">Total Platform Revenue</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Subscription Fees</span>
                      <span className="font-semibold">₹1,89,450</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Transaction Fees</span>
                      <span className="font-semibold">₹56,230</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Complaint Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-card-foreground">{resolutionRate}%</p>
                    <p className="text-sm text-muted-foreground">Resolution Rate</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Total Complaints</span>
                      <span className="font-semibold">{totalComplaints}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Resolved</span>
                      <span className="font-semibold text-chart-2">{resolvedComplaints}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Avg. Resolution Time</span>
                      <span className="font-semibold">1.8 days</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-card-foreground">99.2%</p>
                    <p className="text-sm text-muted-foreground">Platform Uptime</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Avg. Page Load</span>
                      <span className="font-semibold">1.4s</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">API Response Time</span>
                      <span className="font-semibold">120ms</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Error Rate</span>
                      <span className="font-semibold text-chart-2">0.02%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Export Options */}
          <Card>
            <CardHeader>
              <CardTitle>Export Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button data-testid="button-export-users" variant="outline" className="h-20 flex-col">
                  <Users className="text-primary text-xl mb-2" />
                  <span>User Report</span>
                </Button>
                <Button data-testid="button-export-listings" variant="outline" className="h-20 flex-col">
                  <Building className="text-chart-2 text-xl mb-2" />
                  <span>Listings Report</span>
                </Button>
                <Button data-testid="button-export-financial" variant="outline" className="h-20 flex-col">
                  <IndianRupee className="text-chart-3 text-xl mb-2" />
                  <span>Financial Report</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
