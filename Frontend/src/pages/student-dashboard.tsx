import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navigation } from "@/components/navigation";
import { PgCard } from "@/components/pg-card";
import { ComplaintForm } from "@/components/complaint-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useAuth, getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Home, Search, FileText, CreditCard, AlertTriangle, Clock, CheckCircle } from "lucide-react";

export default function StudentDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchFilters, setSearchFilters] = useState({
    city: '',
    minPrice: '',
    maxPrice: '',
    genderPolicy: ''
  });
  const [showComplaintForm, setShowComplaintForm] = useState(false);

  // Fetch student data
  const { data: bookings = [], isLoading: bookingsLoading } = useQuery({
    queryKey: ['/api/students', user?.id, 'bookings'],
    enabled: !!user?.id && activeTab === 'dashboard',
  });

  const { data: requests = [], isLoading: requestsLoading } = useQuery({
    queryKey: ['/api/students', user?.id, 'requests'],
    enabled: !!user?.id && (activeTab === 'dashboard' || activeTab === 'requests'),
  });

  const { data: payments = [], isLoading: paymentsLoading } = useQuery({
    queryKey: ['/api/students', user?.id, 'payments'],
    enabled: !!user?.id && (activeTab === 'dashboard' || activeTab === 'payments'),
  });

  const { data: complaints = [], isLoading: complaintsLoading } = useQuery({
    queryKey: ['/api/students', user?.id, 'complaints'],
    enabled: !!user?.id && (activeTab === 'dashboard' || activeTab === 'complaints'),
  });

  const { data: reminders = [], isLoading: remindersLoading } = useQuery({
    queryKey: ['/api/students', user?.id, 'reminders'],
    enabled: !!user?.id && (activeTab === 'dashboard' || activeTab === 'payments'),
  });

  // Fetch PG listings for search
  const { data: pgListings = [], isLoading: pgLoading } = useQuery({
    queryKey: ['/api/pg-listings', searchFilters],
    enabled: activeTab === 'search',
  });

  const handleRequestJoin = async (pgId: string) => {
    if (!user) return;

    try {
      // First get the PG details to get the owner ID
      const pgResponse = await fetch(`/api/pg-listings/${pgId}`, {
        headers: getAuthHeaders(),
      });
      const pg = await pgResponse.json();

      await apiRequest("POST", "/api/requests", {
        pgId,
        ownerId: pg.ownerId,
        message: "I would like to join this PG.",
      });

      toast({
        title: "Request Sent",
        description: "Your join request has been sent to the owner.",
      });
    } catch (error) {
      console.error("Failed to send request:", error);
      toast({
        title: "Error",
        description: "Failed to send request. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSearch = () => {
    // The query will automatically refetch when searchFilters change
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="text-chart-3"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'accepted':
      case 'paid':
      case 'resolved':
        return <Badge variant="outline" className="text-chart-2"><CheckCircle className="w-3 h-3 mr-1" />Accepted</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      case 'in_progress':
        return <Badge variant="outline" className="text-chart-3">In Progress</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const currentBooking = bookings?.[0]; // Assuming one active booking

  return (
    <div className="flex min-h-screen bg-background">
      <Navigation />
      
      <div className="flex-1 overflow-auto">
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="p-6" data-testid="tab-dashboard">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-foreground mb-2">Student Dashboard</h1>
              <p className="text-muted-foreground">Welcome back! Here's your current status.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Current PG</p>
                      <p className="text-2xl font-bold text-card-foreground">{bookings?.length || 0}</p>
                    </div>
                    <Home className="text-primary text-2xl" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Pending Requests</p>
                      <p className="text-2xl font-bold text-card-foreground">
                        {requests?.filter(r => r.status === 'pending')?.length || 0}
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
                      <p className="text-sm text-muted-foreground">This Month's Rent</p>
                      <p className="text-2xl font-bold text-card-foreground">
                        ₹{currentBooking?.monthlyRent || '0'}
                      </p>
                    </div>
                    <CreditCard className="text-chart-2 text-2xl" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Open Complaints</p>
                      <p className="text-2xl font-bold text-card-foreground">
                        {complaints?.filter(c => c.status !== 'resolved')?.length || 0}
                      </p>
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
                  <CardTitle>Current PG</CardTitle>
                </CardHeader>
                <CardContent>
                  {currentBooking ? (
                    <div>
                      <h4 className="font-medium text-card-foreground mb-2">Active Booking</h4>
                      <p className="text-sm text-muted-foreground mb-2">
                        Monthly Rent: ₹{currentBooking.monthlyRent}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Room: {currentBooking.roomNumber || 'Not assigned'}
                      </p>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No active PG booking</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Payments</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {payments?.slice(0, 3).map((payment) => (
                      <div key={payment.id} className="flex justify-between items-center">
                        <div>
                          <p className="font-medium">₹{payment.amount}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(payment.paymentDate).toLocaleDateString()}
                          </p>
                        </div>
                        {getStatusBadge(payment.status)}
                      </div>
                    )) || <p className="text-muted-foreground">No payments yet</p>}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Search Tab */}
        {activeTab === 'search' && (
          <div className="p-6" data-testid="tab-search">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-foreground mb-2">Find PGs</h1>
              <p className="text-muted-foreground">Search and discover the perfect PG for your needs.</p>
            </div>

            {/* Search Filters */}
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-card-foreground mb-1">Location</label>
                    <Input
                      placeholder="Enter city or area"
                      value={searchFilters.city}
                      onChange={(e) => setSearchFilters({...searchFilters, city: e.target.value})}
                      data-testid="input-search-location"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-card-foreground mb-1">Min Price</label>
                    <Input
                      type="number"
                      placeholder="Min price"
                      value={searchFilters.minPrice}
                      onChange={(e) => setSearchFilters({...searchFilters, minPrice: e.target.value})}
                      data-testid="input-search-min-price"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-card-foreground mb-1">Max Price</label>
                    <Input
                      type="number"
                      placeholder="Max price"
                      value={searchFilters.maxPrice}
                      onChange={(e) => setSearchFilters({...searchFilters, maxPrice: e.target.value})}
                      data-testid="input-search-max-price"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button onClick={handleSearch} className="w-full" data-testid="button-search">
                      <Search className="w-4 h-4 mr-2" />
                      Search
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* PG Listings */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pgListings?.map((pg) => (
                <PgCard
                  key={pg.id}
                  pg={pg}
                  onRequestJoin={handleRequestJoin}
                  onViewDetails={(pgId) => console.log('View details:', pgId)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Requests Tab */}
        {activeTab === 'requests' && (
          <div className="p-6" data-testid="tab-requests">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-foreground mb-2">My Requests</h1>
              <p className="text-muted-foreground">Track the status of your PG join requests.</p>
            </div>

            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-4 font-medium text-muted-foreground">PG Name</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Message</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {requests?.map((request) => (
                        <tr key={request.id} data-testid={`row-request-${request.id}`}>
                          <td className="p-4 font-medium text-card-foreground">Request #{request.id.slice(0, 8)}</td>
                          <td className="p-4">{getStatusBadge(request.status)}</td>
                          <td className="p-4 text-muted-foreground">
                            {new Date(request.createdAt).toLocaleDateString()}
                          </td>
                          <td className="p-4 text-muted-foreground">{request.message}</td>
                        </tr>
                      )) || (
                        <tr>
                          <td colSpan={4} className="p-4 text-center text-muted-foreground">
                            No requests found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Payments Tab */}
        {activeTab === 'payments' && (
          <div className="p-6" data-testid="tab-payments">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-foreground mb-2">Payments & Reminders</h1>
              <p className="text-muted-foreground">Track your rent payments and upcoming dues.</p>
            </div>

            {/* Payment Reminders */}
            {reminders?.length > 0 && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Rent Reminders</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {reminders.map((reminder) => (
                      <div 
                        key={reminder.id} 
                        className={`flex items-center justify-between p-4 rounded-lg border ${
                          reminder.status === 'overdue' 
                            ? 'bg-destructive/10 border-destructive/20' 
                            : 'bg-chart-3/10 border-chart-3/20'
                        }`}
                        data-testid={`reminder-${reminder.id}`}
                      >
                        <div className="flex items-center space-x-3">
                          <AlertTriangle className={reminder.status === 'overdue' ? 'text-destructive' : 'text-chart-3'} />
                          <div>
                            <div className="font-medium text-foreground">
                              {reminder.status === 'overdue' ? 'Overdue Payment' : 'Upcoming Payment'}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              Due: {new Date(reminder.dueDate).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-foreground">₹{reminder.amount}</div>
                          <div className="text-xs text-muted-foreground">{reminder.status}</div>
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
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Amount</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Mode</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {payments?.map((payment) => (
                        <tr key={payment.id} data-testid={`row-payment-${payment.id}`}>
                          <td className="p-4 text-card-foreground">
                            {new Date(payment.paymentDate).toLocaleDateString()}
                          </td>
                          <td className="p-4 font-medium text-card-foreground">₹{payment.amount}</td>
                          <td className="p-4 text-muted-foreground">{payment.paymentMode}</td>
                          <td className="p-4">{getStatusBadge(payment.status)}</td>
                        </tr>
                      )) || (
                        <tr>
                          <td colSpan={4} className="p-4 text-center text-muted-foreground">
                            No payments found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Complaints Tab */}
        {activeTab === 'complaints' && (
          <div className="p-6" data-testid="tab-complaints">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground mb-2">Complaints</h1>
                <p className="text-muted-foreground">File and track complaints about your PG.</p>
              </div>
              <Button 
                onClick={() => setShowComplaintForm(true)} 
                data-testid="button-file-complaint"
              >
                <FileText className="w-4 h-4 mr-2" />
                File Complaint
              </Button>
            </div>

            {showComplaintForm && currentBooking && (
              <div className="mb-6">
                <ComplaintForm
                  pgId={currentBooking.pgId}
                  ownerId={currentBooking.ownerId}
                  onSuccess={() => setShowComplaintForm(false)}
                  onCancel={() => setShowComplaintForm(false)}
                />
              </div>
            )}

            <div className="space-y-4">
              {complaints?.map((complaint) => (
                <Card key={complaint.id} data-testid={`card-complaint-${complaint.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="font-semibold text-card-foreground mb-1">{complaint.title}</h3>
                        <p className="text-sm text-muted-foreground mb-2">{complaint.description}</p>
                        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                          <span>Category: {complaint.category}</span>
                          <span>Filed: {new Date(complaint.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      {getStatusBadge(complaint.status)}
                    </div>
                    
                    {complaint.ownerResponse && (
                      <div className="border-l-2 border-accent pl-4 py-2 bg-accent/5 rounded-r">
                        <p className="text-sm text-card-foreground font-medium">Owner Response:</p>
                        <p className="text-sm text-muted-foreground">{complaint.ownerResponse}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(complaint.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )) || (
                <Card>
                  <CardContent className="p-6 text-center text-muted-foreground">
                    No complaints filed yet
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="fixed bottom-0 left-64 right-0 bg-card border-t border-border p-4 md:hidden">
          <div className="flex space-x-2 overflow-x-auto">
            {[
              { key: 'dashboard', label: 'Dashboard', icon: Home },
              { key: 'search', label: 'Search', icon: Search },
              { key: 'requests', label: 'Requests', icon: FileText },
              { key: 'payments', label: 'Payments', icon: CreditCard },
              { key: 'complaints', label: 'Complaints', icon: AlertTriangle },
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
