import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import Sidebar from "@/components/layout/sidebar";
import { useLocation } from "wouter";
import { getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Check, X, Phone, Mail, Calendar } from "lucide-react";

export default function OwnerRequests() {
  const [location] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: requests, isLoading } = useQuery({
    queryKey: ["/api/requests/owner"],
    enabled: true,
  });

  const updateRequestMutation = useMutation({
    mutationFn: async ({ requestId, status }: { requestId: string; status: string }) => {
      const response = await fetch(`/api/requests/${requestId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("Failed to update request");
      return response.json();
    },
    onSuccess: (_, { status }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/requests/owner"] });
      queryClient.invalidateQueries({ queryKey: ["/api/bookings/owner"] });
      toast({
        title: "Success",
        description: `Request ${status} successfully`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update request",
        variant: "destructive",
      });
    },
  });

  const pendingRequests = requests?.filter((req: any) => req.status === "pending") || [];
  const processedRequests = requests?.filter((req: any) => req.status !== "pending") || [];

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "bg-chart-3/10 text-chart-3",
      accepted: "bg-chart-2/10 text-chart-2",
      rejected: "bg-destructive/10 text-destructive",
    };
    return variants[status as keyof typeof variants] || variants.pending;
  };

  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase();
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath={location} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mb-6">
            <h1 data-testid="title-requests" className="text-2xl font-bold text-foreground mb-2">Join Requests</h1>
            <p className="text-muted-foreground">Review and manage student requests to join your PGs.</p>
          </div>

          {isLoading ? (
            <div data-testid="loading-requests" className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-muted-foreground">Loading requests...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Pending Requests */}
              {pendingRequests.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold mb-4">Pending Requests ({pendingRequests.length})</h2>
                  <div className="space-y-4">
                    {pendingRequests.map((request: any) => (
                      <Card key={request.id} data-testid={`request-card-${request.id}`}>
                        <CardContent className="p-6">
                          <div className="flex justify-between items-start">
                            <div className="flex items-start space-x-4 flex-1">
                              <Avatar className="w-12 h-12">
                                <AvatarFallback>
                                  {getInitials("Student Name")}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <h4 data-testid={`request-student-${request.id}`} className="font-medium text-card-foreground">
                                  Student User
                                </h4>
                                <p className="text-sm text-muted-foreground">Student • 24 years</p>
                                <p className="text-sm text-muted-foreground mt-1">
                                  Requested: PG Property
                                </p>
                                <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
                                  <span className="flex items-center">
                                    <Phone className="w-4 h-4 mr-1" />
                                    +91 9876543210
                                  </span>
                                  <span className="flex items-center">
                                    <Calendar className="w-4 h-4 mr-1" />
                                    {new Date(request.createdAt).toLocaleDateString()}
                                  </span>
                                </div>
                                {request.message && (
                                  <p className="text-sm text-card-foreground mt-2 bg-muted p-2 rounded">
                                    "{request.message}"
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex space-x-2 ml-4">
                              <Button
                                data-testid={`button-accept-${request.id}`}
                                size="sm"
                                className="bg-chart-2 hover:bg-chart-2/90"
                                onClick={() => updateRequestMutation.mutate({ requestId: request.id, status: "accepted" })}
                                disabled={updateRequestMutation.isPending}
                              >
                                <Check className="w-4 h-4 mr-1" />
                                Accept
                              </Button>
                              <Button
                                data-testid={`button-reject-${request.id}`}
                                variant="destructive"
                                size="sm"
                                onClick={() => updateRequestMutation.mutate({ requestId: request.id, status: "rejected" })}
                                disabled={updateRequestMutation.isPending}
                              >
                                <X className="w-4 h-4 mr-1" />
                                Reject
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Processed Requests */}
              {processedRequests.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold mb-4">Previous Requests</h2>
                  <Card>
                    <CardContent className="p-0">
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-muted">
                            <tr>
                              <th className="text-left p-4 font-medium text-muted-foreground">Student</th>
                              <th className="text-left p-4 font-medium text-muted-foreground">PG</th>
                              <th className="text-left p-4 font-medium text-muted-foreground">Contact</th>
                              <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                              <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {processedRequests.map((request: any) => (
                              <tr key={request.id} data-testid={`processed-request-${request.id}`}>
                                <td className="p-4">
                                  <div className="flex items-center space-x-3">
                                    <Avatar className="w-8 h-8">
                                      <AvatarFallback className="text-sm">
                                        {getInitials("Student Name")}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div>
                                      <div className="font-medium text-card-foreground">Student User</div>
                                      <div className="text-sm text-muted-foreground">24 years</div>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-4 text-card-foreground">PG Property</td>
                                <td className="p-4 text-muted-foreground">+91 9876543210</td>
                                <td className="p-4 text-muted-foreground">
                                  {new Date(request.createdAt).toLocaleDateString()}
                                </td>
                                <td className="p-4">
                                  <Badge 
                                    data-testid={`request-status-${request.id}`}
                                    className={getStatusBadge(request.status)}
                                  >
                                    {request.status}
                                  </Badge>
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

              {requests?.length === 0 && (
                <Card>
                  <CardContent className="p-8 text-center">
                    <div className="text-muted-foreground">
                      <Mail className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p className="text-lg mb-2">No requests yet</p>
                      <p className="text-sm">Student requests will appear here when they apply to join your PGs.</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
