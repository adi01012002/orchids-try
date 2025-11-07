import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Sidebar from "@/components/layout/sidebar";
import { useLocation } from "wouter";
import { getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Calendar, IndianRupee } from "lucide-react";

export default function StudentRequests() {
  const [location] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: requests, isLoading } = useQuery({
    queryKey: ["/api/requests/student"],
    enabled: true,
  });

  const cancelRequestMutation = useMutation({
    mutationFn: async (requestId: string) => {
      const response = await fetch(`/api/requests/${requestId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ status: "rejected" }),
      });
      if (!response.ok) throw new Error("Failed to cancel request");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/requests/student"] });
      toast({
        title: "Success",
        description: "Request cancelled successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to cancel request",
        variant: "destructive",
      });
    },
  });

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "bg-chart-3/10 text-chart-3",
      accepted: "bg-chart-2/10 text-chart-2",
      rejected: "bg-destructive/10 text-destructive",
    };
    return variants[status as keyof typeof variants] || variants.pending;
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath={location} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mb-6">
            <h1 data-testid="title-requests" className="text-2xl font-bold text-foreground mb-2">My Requests</h1>
            <p className="text-muted-foreground">Track the status of your PG join requests.</p>
          </div>

          {isLoading ? (
            <div data-testid="loading-requests" className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-muted-foreground">Loading requests...</p>
            </div>
          ) : requests?.length ? (
            <Card>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-4 font-medium text-muted-foreground">PG Name</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Location</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Rent</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {requests.map((request: any) => (
                        <tr key={request.id} data-testid={`request-row-${request.id}`}>
                          <td className="p-4 font-medium text-card-foreground">PG Listing</td>
                          <td className="p-4 text-muted-foreground">Location</td>
                          <td className="p-4 text-muted-foreground">₹8,000</td>
                          <td className="p-4">
                            <Badge 
                              data-testid={`status-${request.id}`}
                              className={getStatusBadge(request.status)}
                            >
                              {request.status}
                            </Badge>
                          </td>
                          <td className="p-4 text-muted-foreground">
                            {new Date(request.createdAt).toLocaleDateString()}
                          </td>
                          <td className="p-4">
                            {request.status === "pending" ? (
                              <Button
                                data-testid={`button-cancel-${request.id}`}
                                variant="destructive"
                                size="sm"
                                onClick={() => cancelRequestMutation.mutate(request.id)}
                                disabled={cancelRequestMutation.isPending}
                              >
                                Cancel
                              </Button>
                            ) : (
                              <Button
                                data-testid={`button-details-${request.id}`}
                                variant="outline"
                                size="sm"
                              >
                                Details
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="text-muted-foreground">
                  <Send className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg mb-2">No requests found</p>
                  <p className="text-sm">You haven't sent any PG join requests yet.</p>
                  <Button data-testid="button-search-pgs" className="mt-4" onClick={() => setLocation("/student/search")}>
                    Search PGs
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
