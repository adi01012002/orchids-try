import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navigation } from "@/components/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth, getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Home, 
  Users, 
  Building, 
  AlertTriangle, 
  FileText, 
  Settings, 
  Search,
  Shield,
  BarChart3,
  Eye,
  Ban,
  CheckCircle,
  Clock
} from "lucide-react";

export default function AdminDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showUserDetails, setShowUserDetails] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch admin data
  const { data: allComplaints = [], isLoading: complaintsLoading } = useQuery({
    queryKey: ['/api/complaints'],
    enabled: !!user?.id && user?.role === 'admin',
  });

  // Note: These endpoints would need to be implemented in the backend for full admin functionality
  const { data: allUsers = [], isLoading: usersLoading } = useQuery({
    queryKey: ['/api/admin/users'],
    enabled: !!user?.id && user?.role === 'admin' && activeTab === 'users',
    queryFn: async () => {
      // This would be implemented as an admin-only endpoint
      return [];
    }
  });

  const { data: allPgListings = [], isLoading: pgListingsLoading } = useQuery({
    queryKey: ['/api/pg-listings'],
    enabled: !!user?.id && user?.role === 'admin' && activeTab === 'listings',
  });

  // Mutations for admin actions
  const updateComplaintMutation = useMutation({
    mutationFn: ({ complaintId, status }: { complaintId: string; status: string }) =>
      apiRequest("PUT", `/api/complaints/${complaintId}`, { status }),
    onSuccess: () => {
      toast({ title: "Success", description: "Complaint updated successfully." });
      queryClient.invalidateQueries({ queryKey: ['/api/complaints'] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to update complaint.", variant: "destructive" });
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="text-chart-3"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'active':
      case 'resolved':
        return <Badge variant="outline" className="text-chart-2"><CheckCircle className="w-3 h-3 mr-1" />Resolved</Badge>;
      case 'in_progress':
        return <Badge variant="outline" className="text-chart-3">In Progress</Badge>;
      case 'inactive':
      case 'blocked':
        return <Badge variant="destructive"><Ban className="w-3 h-3 mr-1" />Blocked</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return <Badge variant="destructive">Urgent</Badge>;
      case 'high':
        return <Badge className="bg-chart-3 text-white">High</Badge>;
      case 'normal':
        return <Badge variant="outline">Normal</Badge>;
      default:
        return <Badge variant="outline">{priority}</Badge>;
    }
  };

  const totalUsers = allUsers.length;
  const totalPGs = allPgListings.length;
  const totalComplaints = allComplaints.length;
  const pendingComplaints = allComplaints.filter(c => c.status === 'pending').length;

  return (
    <div className="flex min-h-screen bg-background">
      <Navigation />
      
      <div className="flex-1 overflow-auto">
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="p-6" data-testid="tab-dashboard">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-foreground mb-2">Admin Dashboard</h1>
              <p className="text-muted-foreground">Platform overview and key metrics.</p>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Users</p>
                      <p className="text-2xl font-bold text-card-foreground">{totalUsers}</p>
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
                      <p className="text-2xl font-bold text-card-foreground">{totalPGs}</p>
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
                      <p className="text-sm text-muted-foreground">Total Complaints</p>
                      <p className="text-2xl font-bold text-card-foreground">{totalComplaints}</p>
                      <p className="text-xs text-chart-2">System health</p>
                    </div>
                    <BarChart3 className="text-chart-3 text-2xl" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Pending Complaints</p>
                      <p className="text-2xl font-bold text-card-foreground">{pendingComplaints}</p>
                      <p className="text-xs text-destructive">Needs attention</p>
                    </div>
                    <AlertTriangle className="text-destructive text-2xl" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
                      <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-card-foreground">PG listing approved</p>
                        <p className="text-xs text-muted-foreground">4 hours ago</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-destructive rounded-full mt-2"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-card-foreground">Urgent complaint filed</p>
                        <p className="text-xs text-muted-foreground">6 hours ago</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>System Health</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Platform Uptime</span>
                      <span className="font-semibold text-chart-2">99.9%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Active Sessions</span>
                      <span className="font-semibold">1,247</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Response Time</span>
                      <span className="font-semibold text-chart-2">0.8s</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Error Rate</span>
                      <span className="font-semibold text-chart-2">0.1%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="p-6" data-testid="tab-users">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground mb-2">User Management</h1>
                <p className="text-muted-foreground">Manage platform users and their access.</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64"
                    data-testid="input-search-users"
                  />
                </div>
              </div>
            </div>

            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-4 font-medium text-muted-foreground">User</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Role</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Email</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Joined</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {allUsers.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-muted-foreground">
                            <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                            <p>No users found</p>
                            <p className="text-sm">User management features will be available here</p>
                          </td>
                        </tr>
                      ) : (
                        allUsers.map((userItem: any) => (
                          <tr key={userItem.id} data-testid={`row-user-${userItem.id}`}>
                            <td className="p-4 font-medium text-card-foreground">{userItem.name}</td>
                            <td className="p-4">
                              <Badge variant="outline" className="capitalize">
                                {userItem.role}
                              </Badge>
                            </td>
                            <td className="p-4 text-muted-foreground">{userItem.email}</td>
                            <td className="p-4">{getStatusBadge(userItem.isActive ? 'active' : 'inactive')}</td>
                            <td className="p-4 text-muted-foreground">
                              {new Date(userItem.createdAt).toLocaleDateString()}
                            </td>
                            <td className="p-4">
                              <div className="flex space-x-2">
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => {
                                    setSelectedUser(userItem);
                                    setShowUserDetails(true);
                                  }}
                                  data-testid={`button-view-user-${userItem.id}`}
                                >
                                  <Eye className="w-3 h-3 mr-1" />
                                  View
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant={userItem.isActive ? "destructive" : "default"}
                                  data-testid={`button-toggle-user-${userItem.id}`}
                                >
                                  {userItem.isActive ? 'Block' : 'Unblock'}
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* PG Listings Tab */}
        {activeTab === 'listings' && (
          <div className="p-6" data-testid="tab-listings">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-foreground mb-2">PG Listings</h1>
              <p className="text-muted-foreground">Monitor and moderate PG listings on the platform.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {allPgListings.map((pg) => (
                <Card key={pg.id} data-testid={`card-pg-listing-${pg.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-card-foreground">{pg.title}</h3>
                      {getStatusBadge(pg.isActive ? 'active' : 'inactive')}
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{pg.location}, {pg.city}</p>
                    <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                      <div>
                        <span className="text-muted-foreground">Capacity:</span>
                        <span className="font-medium text-card-foreground ml-1">{pg.capacity}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Rent:</span>
                        <span className="font-medium text-card-foreground ml-1">₹{pg.price}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Available:</span>
                        <span className="font-medium text-chart-2 ml-1">{pg.availableRooms}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Gender:</span>
                        <span className="font-medium text-card-foreground ml-1">{pg.genderPolicy}</span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline" data-testid={`button-view-pg-${pg.id}`}>
                        <Eye className="w-3 h-3 mr-1" />
                        View
                      </Button>
                      <Button 
                        size="sm" 
                        variant={pg.isActive ? "destructive" : "default"}
                        data-testid={`button-toggle-pg-${pg.id}`}
                      >
                        {pg.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Complaints Tab */}
        {activeTab === 'complaints' && (
          <div className="p-6" data-testid="tab-complaints">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground mb-2">Complaints Overview</h1>
                <p className="text-muted-foreground">Monitor and escalate complaints across the platform.</p>
              </div>
              <div className="flex items-center space-x-4">
                <Select defaultValue="all">
                  <SelectTrigger className="w-40" data-testid="select-complaint-filter">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Complaints</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-4">
              {allComplaints.map((complaint) => (
                <Card key={complaint.id} data-testid={`card-admin-complaint-${complaint.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="font-semibold text-card-foreground">{complaint.title}</h3>
                          {getStatusBadge(complaint.status)}
                          {getPriorityBadge(complaint.priority)}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          <strong>Student #{complaint.studentId.slice(0, 8)}</strong> → 
                          <strong> Owner #{complaint.ownerId.slice(0, 8)}</strong> • 
                          Category: {complaint.category}
                        </p>
                        <p className="text-sm text-card-foreground mb-3">{complaint.description}</p>
                        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                          <span>Filed: {new Date(complaint.createdAt).toLocaleDateString()}</span>
                          <span>PG: #{complaint.pgId.slice(0, 8)}</span>
                        </div>
                      </div>
                    </div>
                    
                    {complaint.ownerResponse && (
                      <div className="border-l-4 border-primary pl-4 bg-accent/5 rounded-r p-4 mb-4">
                        <p className="text-sm text-card-foreground font-medium mb-1">Owner Response:</p>
                        <p className="text-sm text-muted-foreground mb-2">{complaint.ownerResponse}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(complaint.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                    )}

                    {complaint.status === 'pending' && (
                      <div className="flex items-center space-x-3">
                        <Button 
                          size="sm"
                          onClick={() => updateComplaintMutation.mutate({ complaintId: complaint.id, status: 'in_progress' })}
                          data-testid={`button-escalate-${complaint.id}`}
                        >
                          Escalate
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => updateComplaintMutation.mutate({ complaintId: complaint.id, status: 'resolved' })}
                          data-testid={`button-mark-resolved-${complaint.id}`}
                        >
                          Mark Resolved
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <div className="p-6" data-testid="tab-reports">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-foreground mb-2">Platform Reports</h1>
              <p className="text-muted-foreground">Analytics and insights about platform usage.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>User Growth</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Total Students</span>
                      <span className="font-semibold">892</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Total Owners</span>
                      <span className="font-semibold">156</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Growth Rate</span>
                      <span className="font-semibold text-chart-2">+12% monthly</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Platform Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Active Bookings</span>
                      <span className="font-semibold">724</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Monthly Revenue</span>
                      <span className="font-semibold">₹54,32,000</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Avg. Resolution Time</span>
                      <span className="font-semibold text-chart-2">2.3 days</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Geographic Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Bangalore</span>
                      <span className="font-semibold">45%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Delhi</span>
                      <span className="font-semibold">22%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Mumbai</span>
                      <span className="font-semibold">18%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Others</span>
                      <span className="font-semibold">15%</span>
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
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Water Issues</span>
                      <span className="font-semibold">32%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Internet Problems</span>
                      <span className="font-semibold">24%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Cleanliness</span>
                      <span className="font-semibold">18%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Others</span>
                      <span className="font-semibold">26%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="p-6" data-testid="tab-settings">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-foreground mb-2">Platform Settings</h1>
              <p className="text-muted-foreground">Configure platform-wide settings and policies.</p>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>General Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Platform Maintenance Mode</p>
                      <p className="text-sm text-muted-foreground">Enable maintenance mode for platform updates</p>
                    </div>
                    <Button variant="outline" data-testid="button-maintenance-mode">
                      Disabled
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">New User Registration</p>
                      <p className="text-sm text-muted-foreground">Allow new users to register on the platform</p>
                    </div>
                    <Button variant="outline" data-testid="button-user-registration">
                      Enabled
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Content Moderation</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Auto-approve PG Listings</p>
                      <p className="text-sm text-muted-foreground">Automatically approve new PG listings</p>
                    </div>
                    <Button variant="outline" data-testid="button-auto-approve">
                      Disabled
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Complaint Auto-escalation</p>
                      <p className="text-sm text-muted-foreground">Auto-escalate complaints after 48 hours</p>
                    </div>
                    <Button variant="outline" data-testid="button-auto-escalate">
                      Enabled
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Notification Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Email Notifications</p>
                      <p className="text-sm text-muted-foreground">Send email notifications for important events</p>
                    </div>
                    <Button variant="outline" data-testid="button-email-notifications">
                      Enabled
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">SMS Notifications</p>
                      <p className="text-sm text-muted-foreground">Send SMS notifications for urgent matters</p>
                    </div>
                    <Button variant="outline" data-testid="button-sms-notifications">
                      Disabled
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* User Details Dialog */}
        <Dialog open={showUserDetails} onOpenChange={setShowUserDetails}>
          <DialogContent data-testid="dialog-user-details">
            <DialogHeader>
              <DialogTitle>User Details</DialogTitle>
            </DialogHeader>
            {selectedUser && (
              <div className="space-y-4">
                <div>
                  <p className="font-medium">Name: {selectedUser.name}</p>
                  <p className="text-sm text-muted-foreground">Email: {selectedUser.email}</p>
                  <p className="text-sm text-muted-foreground">Role: {selectedUser.role}</p>
                  <p className="text-sm text-muted-foreground">
                    Joined: {new Date(selectedUser.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex space-x-3">
                  <Button variant="outline" onClick={() => setShowUserDetails(false)}>
                    Close
                  </Button>
                  <Button variant={selectedUser.isActive ? "destructive" : "default"}>
                    {selectedUser.isActive ? 'Block User' : 'Unblock User'}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Navigation Tabs */}
        <div className="fixed bottom-0 left-64 right-0 bg-card border-t border-border p-4 md:hidden">
          <div className="flex space-x-2 overflow-x-auto">
            {[
              { key: 'dashboard', label: 'Dashboard', icon: Home },
              { key: 'users', label: 'Users', icon: Users },
              { key: 'listings', label: 'Listings', icon: Building },
              { key: 'complaints', label: 'Complaints', icon: AlertTriangle },
              { key: 'reports', label: 'Reports', icon: FileText },
              { key: 'settings', label: 'Settings', icon: Settings },
            ].map(({ key, label, icon: Icon }) => (
              <Button
                key={key}
                variant={activeTab === key ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab(key)}
                className="flex-shrink-0"
                data-testid={`tab-${key}`}
              >
                <Icon className="w-4 h-4 mr-1" />
                {label}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
