import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Navigation } from "@/components/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth, getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Home, 
  Building, 
  Users, 
  FileText, 
  CreditCard, 
  AlertTriangle, 
  Plus, 
  Check, 
  X, 
  Clock,
  Edit,
  Eye
} from "lucide-react";

const pgListingSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  location: z.string().min(1, "Location is required"),
  city: z.string().min(1, "City is required"),
  price: z.string().min(1, "Price is required"),
  capacity: z.string().min(1, "Capacity is required"),
  availableRooms: z.string().min(1, "Available rooms is required"),
  genderPolicy: z.enum(["male", "female", "coed"], { required_error: "Gender policy is required" }),
  amenities: z.array(z.string()).optional(),
});

const paymentSchema = z.object({
  bookingId: z.string().min(1, "Booking is required"),
  studentId: z.string().min(1, "Student is required"),
  amount: z.string().min(1, "Amount is required"),
  paymentMode: z.enum(["cash", "upi", "bank_transfer", "other"], { required_error: "Payment mode is required" }),
  paymentDate: z.string().min(1, "Payment date is required"),
});

type PgListingFormData = z.infer<typeof pgListingSchema>;
type PaymentFormData = z.infer<typeof paymentSchema>;

export default function OwnerDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showPgForm, setShowPgForm] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);

  // Fetch owner data
  const { data: pgListings = [], isLoading: pgLoading } = useQuery({
    queryKey: ['/api/owners', user?.id, 'pg-listings'],
    enabled: !!user?.id,
  });

  const { data: requests = [], isLoading: requestsLoading } = useQuery({
    queryKey: ['/api/owners', user?.id, 'requests'],
    enabled: !!user?.id,
  });

  const { data: bookings = [], isLoading: bookingsLoading } = useQuery({
    queryKey: ['/api/owners', user?.id, 'bookings'],
    enabled: !!user?.id,
  });

  const { data: payments = [], isLoading: paymentsLoading } = useQuery({
    queryKey: ['/api/owners', user?.id, 'payments'],
    enabled: !!user?.id,
  });

  const { data: complaints = [], isLoading: complaintsLoading } = useQuery({
    queryKey: ['/api/owners', user?.id, 'complaints'],
    enabled: !!user?.id,
  });

  // Forms
  const pgForm = useForm<PgListingFormData>({
    resolver: zodResolver(pgListingSchema),
    defaultValues: {
      title: "",
      description: "",
      location: "",
      city: "",
      price: "",
      capacity: "",
      availableRooms: "",
      genderPolicy: undefined,
      amenities: [],
    },
  });

  const paymentForm = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      bookingId: "",
      studentId: "",
      amount: "",
      paymentMode: undefined,
      paymentDate: "",
    },
  });

  // Mutations
  const createPgMutation = useMutation({
    mutationFn: (data: PgListingFormData) => apiRequest("POST", "/api/pg-listings", {
      ...data,
      price: parseFloat(data.price),
      capacity: parseInt(data.capacity),
      availableRooms: parseInt(data.availableRooms),
    }),
    onSuccess: () => {
      toast({ title: "Success", description: "PG listing created successfully." });
      setShowPgForm(false);
      pgForm.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/owners', user?.id, 'pg-listings'] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to create PG listing.", variant: "destructive" });
    },
  });

  const updateRequestMutation = useMutation({
    mutationFn: ({ requestId, status }: { requestId: string; status: string }) =>
      apiRequest("PUT", `/api/requests/${requestId}`, { status }),
    onSuccess: () => {
      toast({ title: "Success", description: "Request updated successfully." });
      queryClient.invalidateQueries({ queryKey: ['/api/owners', user?.id, 'requests'] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to update request.", variant: "destructive" });
    },
  });

  const createPaymentMutation = useMutation({
    mutationFn: (data: PaymentFormData) => apiRequest("POST", "/api/payments", {
      ...data,
      ownerId: user?.id,
      amount: parseFloat(data.amount),
      paymentDate: new Date(data.paymentDate).toISOString(),
    }),
    onSuccess: () => {
      toast({ title: "Success", description: "Payment recorded successfully." });
      setShowPaymentForm(false);
      paymentForm.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/owners', user?.id, 'payments'] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to record payment.", variant: "destructive" });
    },
  });

  const updateComplaintMutation = useMutation({
    mutationFn: ({ complaintId, ownerResponse, status }: { complaintId: string; ownerResponse: string; status: string }) =>
      apiRequest("PUT", `/api/complaints/${complaintId}`, { ownerResponse, status }),
    onSuccess: () => {
      toast({ title: "Success", description: "Complaint updated successfully." });
      queryClient.invalidateQueries({ queryKey: ['/api/owners', user?.id, 'complaints'] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to update complaint.", variant: "destructive" });
    },
  });

  const handleRequestAction = (requestId: string, status: 'accepted' | 'rejected') => {
    updateRequestMutation.mutate({ requestId, status });
  };

  const handleComplaintResponse = (complaintId: string, response: string, status: string) => {
    updateComplaintMutation.mutate({ complaintId, ownerResponse: response, status });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="text-chart-3"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'accepted':
      case 'paid':
      case 'resolved':
      case 'active':
        return <Badge variant="outline" className="text-chart-2"><Check className="w-3 h-3 mr-1" />Active</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      case 'in_progress':
        return <Badge variant="outline" className="text-chart-3">In Progress</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const totalRevenue = payments.reduce((sum, payment) => sum + parseFloat(payment.amount), 0);
  const pendingRequests = requests.filter(r => r.status === 'pending').length;
  const activeComplaints = complaints.filter(c => c.status !== 'resolved').length;

  return (
    <div className="flex min-h-screen bg-background">
      <Navigation />
      
      <div className="flex-1 overflow-auto">
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="p-6" data-testid="tab-dashboard">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-foreground mb-2">Owner Dashboard</h1>
              <p className="text-muted-foreground">Overview of your PG business operations.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total PGs</p>
                      <p className="text-2xl font-bold text-card-foreground">{pgListings.length}</p>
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
                      <p className="text-2xl font-bold text-card-foreground">{bookings.length}</p>
                    </div>
                    <Users className="text-primary text-2xl" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Revenue</p>
                      <p className="text-2xl font-bold text-card-foreground">₹{totalRevenue.toLocaleString()}</p>
                    </div>
                    <CreditCard className="text-chart-2 text-2xl" />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Pending Requests</p>
                      <p className="text-2xl font-bold text-card-foreground">{pendingRequests}</p>
                    </div>
                    <Clock className="text-chart-3 text-2xl" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Requests</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {requests.slice(0, 3).map((request) => (
                      <div key={request.id} className="flex justify-between items-center">
                        <div>
                          <p className="font-medium">Request #{request.id.slice(0, 8)}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(request.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        {getStatusBadge(request.status)}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <Button onClick={() => setShowPgForm(true)} className="h-16" data-testid="button-add-pg">
                      <Plus className="w-4 h-4 mr-2" />
                      Add New PG
                    </Button>
                    <Button 
                      onClick={() => setShowPaymentForm(true)} 
                      variant="outline" 
                      className="h-16"
                      data-testid="button-record-payment"
                    >
                      <CreditCard className="w-4 h-4 mr-2" />
                      Record Payment
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* PG Listings Tab */}
        {activeTab === 'listings' && (
          <div className="p-6" data-testid="tab-listings">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground mb-2">My PG Listings</h1>
                <p className="text-muted-foreground">Manage your PG properties and availability.</p>
              </div>
              <Button onClick={() => setShowPgForm(true)} data-testid="button-add-new-pg">
                <Plus className="w-4 h-4 mr-2" />
                Add New PG
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pgListings.map((pg) => (
                <Card key={pg.id} data-testid={`card-pg-${pg.id}`}>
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
                        <span className="text-muted-foreground">Available:</span>
                        <span className="font-medium text-chart-2 ml-1">{pg.availableRooms}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Rent:</span>
                        <span className="font-medium text-card-foreground ml-1">₹{pg.price}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Gender:</span>
                        <span className="font-medium text-card-foreground ml-1">{pg.genderPolicy}</span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline" data-testid={`button-edit-${pg.id}`}>
                        <Edit className="w-3 h-3 mr-1" />
                        Edit
                      </Button>
                      <Button size="sm" variant="outline" data-testid={`button-view-${pg.id}`}>
                        <Eye className="w-3 h-3 mr-1" />
                        View
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Requests Tab */}
        {activeTab === 'requests' && (
          <div className="p-6" data-testid="tab-requests">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-foreground mb-2">Join Requests</h1>
              <p className="text-muted-foreground">Review and manage student requests to join your PGs.</p>
            </div>

            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-4 font-medium text-muted-foreground">Student</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">PG</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {requests.map((request) => (
                        <tr key={request.id} data-testid={`row-request-${request.id}`}>
                          <td className="p-4 font-medium text-card-foreground">Student #{request.studentId.slice(0, 8)}</td>
                          <td className="p-4 text-card-foreground">PG #{request.pgId.slice(0, 8)}</td>
                          <td className="p-4 text-muted-foreground">
                            {new Date(request.createdAt).toLocaleDateString()}
                          </td>
                          <td className="p-4">{getStatusBadge(request.status)}</td>
                          <td className="p-4">
                            {request.status === 'pending' && (
                              <div className="flex space-x-2">
                                <Button 
                                  size="sm" 
                                  onClick={() => handleRequestAction(request.id, 'accepted')}
                                  data-testid={`button-accept-${request.id}`}
                                >
                                  <Check className="w-3 h-3 mr-1" />
                                  Accept
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="destructive" 
                                  onClick={() => handleRequestAction(request.id, 'rejected')}
                                  data-testid={`button-reject-${request.id}`}
                                >
                                  <X className="w-3 h-3 mr-1" />
                                  Reject
                                </Button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tenants Tab */}
        {activeTab === 'tenants' && (
          <div className="p-6" data-testid="tab-tenants">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-foreground mb-2">Tenant Management</h1>
              <p className="text-muted-foreground">Manage your current tenants and their details.</p>
            </div>

            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-4 font-medium text-muted-foreground">Tenant</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">PG</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Room</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Rent</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {bookings.map((booking) => (
                        <tr key={booking.id} data-testid={`row-tenant-${booking.id}`}>
                          <td className="p-4 font-medium text-card-foreground">Student #{booking.studentId.slice(0, 8)}</td>
                          <td className="p-4 text-card-foreground">PG #{booking.pgId.slice(0, 8)}</td>
                          <td className="p-4 text-muted-foreground">{booking.roomNumber || 'Not assigned'}</td>
                          <td className="p-4 font-medium text-card-foreground">₹{booking.monthlyRent}</td>
                          <td className="p-4">{getStatusBadge(booking.status)}</td>
                          <td className="p-4">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => {
                                setSelectedBooking(booking);
                                setShowPaymentForm(true);
                                paymentForm.setValue('bookingId', booking.id);
                                paymentForm.setValue('studentId', booking.studentId);
                              }}
                              data-testid={`button-record-payment-${booking.id}`}
                            >
                              Record Payment
                            </Button>
                          </td>
                        </tr>
                      ))}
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
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground mb-2">Payment Management</h1>
                <p className="text-muted-foreground">Record and track tenant payments.</p>
              </div>
              <Button onClick={() => setShowPaymentForm(true)} data-testid="button-record-new-payment">
                <Plus className="w-4 h-4 mr-2" />
                Record Payment
              </Button>
            </div>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Payment Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Total Collected</p>
                    <p className="text-2xl font-bold text-chart-2">₹{totalRevenue.toLocaleString()}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">This Month</p>
                    <p className="text-2xl font-bold text-card-foreground">
                      ₹{payments.filter(p => new Date(p.paymentDate).getMonth() === new Date().getMonth())
                        .reduce((sum, p) => sum + parseFloat(p.amount), 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Total Payments</p>
                    <p className="text-2xl font-bold text-card-foreground">{payments.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Payments</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Tenant</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Amount</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Mode</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {payments.map((payment) => (
                        <tr key={payment.id} data-testid={`row-payment-${payment.id}`}>
                          <td className="p-4 text-card-foreground">
                            {new Date(payment.paymentDate).toLocaleDateString()}
                          </td>
                          <td className="p-4 font-medium text-card-foreground">Student #{payment.studentId.slice(0, 8)}</td>
                          <td className="p-4 font-medium text-card-foreground">₹{payment.amount}</td>
                          <td className="p-4 text-muted-foreground">{payment.paymentMode}</td>
                          <td className="p-4">{getStatusBadge(payment.status)}</td>
                        </tr>
                      ))}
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
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-foreground mb-2">Tenant Complaints</h1>
              <p className="text-muted-foreground">View and respond to complaints from your tenants.</p>
            </div>

            <div className="space-y-6">
              {complaints.map((complaint) => (
                <Card key={complaint.id} data-testid={`card-complaint-${complaint.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="font-semibold text-card-foreground">{complaint.title}</h3>
                          {getStatusBadge(complaint.status)}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          <strong>Student #{complaint.studentId.slice(0, 8)}</strong> • Category: {complaint.category}
                        </p>
                        <p className="text-sm text-card-foreground mb-3">{complaint.description}</p>
                        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                          <span>Filed: {new Date(complaint.createdAt).toLocaleDateString()}</span>
                          <span>Priority: {complaint.priority}</span>
                        </div>
                      </div>
                    </div>
                    
                    {complaint.ownerResponse && (
                      <div className="border-l-4 border-primary pl-4 bg-accent/5 rounded-r p-4 mb-4">
                        <p className="text-sm text-card-foreground font-medium mb-1">Your Response:</p>
                        <p className="text-sm text-muted-foreground mb-2">{complaint.ownerResponse}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(complaint.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                    )}

                    {complaint.status !== 'resolved' && (
                      <div className="flex items-center space-x-3">
                        <Input 
                          placeholder="Add response..." 
                          className="flex-1" 
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              const response = (e.target as HTMLInputElement).value;
                              if (response.trim()) {
                                handleComplaintResponse(complaint.id, response, 'in_progress');
                                (e.target as HTMLInputElement).value = '';
                              }
                            }
                          }}
                          data-testid={`input-response-${complaint.id}`}
                        />
                        <Button 
                          size="sm"
                          onClick={() => handleComplaintResponse(complaint.id, complaint.ownerResponse || '', 'resolved')}
                          data-testid={`button-resolve-${complaint.id}`}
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

        {/* PG Form Dialog */}
        <Dialog open={showPgForm} onOpenChange={setShowPgForm}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-pg-form">
            <DialogHeader>
              <DialogTitle>Add New PG Listing</DialogTitle>
            </DialogHeader>
            <Form {...pgForm}>
              <form onSubmit={pgForm.handleSubmit((data) => createPgMutation.mutate(data))} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={pgForm.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input placeholder="PG Name" {...field} data-testid="input-pg-title" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={pgForm.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <Input placeholder="City" {...field} data-testid="input-pg-city" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={pgForm.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location</FormLabel>
                      <FormControl>
                        <Input placeholder="Full address" {...field} data-testid="input-pg-location" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={pgForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Describe your PG..." {...field} data-testid="textarea-pg-description" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={pgForm.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Monthly Rent (₹)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="8000" {...field} data-testid="input-pg-price" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={pgForm.control}
                    name="capacity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Total Capacity</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="20" {...field} data-testid="input-pg-capacity" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={pgForm.control}
                    name="availableRooms"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Available Rooms</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="5" {...field} data-testid="input-pg-available" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={pgForm.control}
                  name="genderPolicy"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gender Policy</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-pg-gender">
                            <SelectValue placeholder="Select gender policy" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="male">Male Only</SelectItem>
                          <SelectItem value="female">Female Only</SelectItem>
                          <SelectItem value="coed">Co-ed</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex space-x-3 pt-4">
                  <Button type="submit" disabled={createPgMutation.isPending} data-testid="button-submit-pg">
                    {createPgMutation.isPending ? "Creating..." : "Create PG Listing"}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowPgForm(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        {/* Payment Form Dialog */}
        <Dialog open={showPaymentForm} onOpenChange={setShowPaymentForm}>
          <DialogContent data-testid="dialog-payment-form">
            <DialogHeader>
              <DialogTitle>Record Payment</DialogTitle>
            </DialogHeader>
            <Form {...paymentForm}>
              <form onSubmit={paymentForm.handleSubmit((data) => createPaymentMutation.mutate(data))} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={paymentForm.control}
                    name="bookingId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Booking</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-payment-booking">
                              <SelectValue placeholder="Select booking" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {bookings.map((booking) => (
                              <SelectItem key={booking.id} value={booking.id}>
                                Booking #{booking.id.slice(0, 8)} - ₹{booking.monthlyRent}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={paymentForm.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount (₹)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="8000" {...field} data-testid="input-payment-amount" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={paymentForm.control}
                    name="paymentMode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Payment Mode</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-payment-mode">
                              <SelectValue placeholder="Select payment mode" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="cash">Cash</SelectItem>
                            <SelectItem value="upi">UPI</SelectItem>
                            <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={paymentForm.control}
                    name="paymentDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Payment Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-payment-date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <Button type="submit" disabled={createPaymentMutation.isPending} data-testid="button-submit-payment">
                    {createPaymentMutation.isPending ? "Recording..." : "Record Payment"}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowPaymentForm(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        {/* Navigation Tabs */}
        <div className="fixed bottom-0 left-64 right-0 bg-card border-t border-border p-4 md:hidden">
          <div className="flex space-x-2 overflow-x-auto">
            {[
              { key: 'dashboard', label: 'Dashboard', icon: Home },
              { key: 'listings', label: 'Listings', icon: Building },
              { key: 'requests', label: 'Requests', icon: FileText },
              { key: 'tenants', label: 'Tenants', icon: Users },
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
