import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import Sidebar from "@/components/layout/sidebar";
import { useLocation } from "wouter";
import { getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Send, Calendar, Tag, CheckCircle } from "lucide-react";

export default function OwnerComplaints() {
  const [location] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [responses, setResponses] = useState<{ [key: string]: string }>({});

  const { data: complaints, isLoading } = useQuery({
    queryKey: ["/api/complaints/owner"],
    enabled: true,
  });

  const updateComplaintMutation = useMutation({
    mutationFn: async ({ complaintId, status, response }: { complaintId: string; status: string; response?: string }) => {
      const response_data = await fetch(`/api/complaints/${complaintId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ status, response }),
      });
      if (!response_data.ok) throw new Error("Failed to update complaint");
      return response_data.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/complaints/owner"] });
      setResponses({});
      toast({
        title: "Success",
        description: "Complaint updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update complaint",
        variant: "destructive",
      });
    },
  });

  const handleResponseChange = (complaintId: string, response: string) => {
    setResponses(prev => ({ ...prev, [complaintId]: response }));
  };

  const handleReply = (complaintId: string) => {
    const response = responses[complaintId];
    if (!response?.trim()) return;
    
    updateComplaintMutation.mutate({ 
      complaintId, 
      status: "in_progress", 
      response 
    });
  };

  const handleMarkResolved = (complaintId: string) => {
    updateComplaintMutation.mutate({ 
      complaintId, 
      status: "resolved" 
    });
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "bg-destructive/10 text-destructive",
      in_progress: "bg-chart-3/10 text-chart-3",
      resolved: "bg-chart-2/10 text-chart-2",
    };
    return variants[status as keyof typeof variants] || variants.pending;
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      water: "bg-blue-100 text-blue-800",
      electricity: "bg-yellow-100 text-yellow-800",
      cleanliness: "bg-green-100 text-green-800",
      food: "bg-orange-100 text-orange-800",
      internet: "bg-purple-100 text-purple-800",
      maintenance: "bg-gray-100 text-gray-800",
      security: "bg-red-100 text-red-800",
      other: "bg-slate-100 text-slate-800",
    };
    return colors[category as keyof typeof colors] || colors.other;
  };

  const pendingComplaints = complaints?.filter((complaint: any) => complaint.status === "pending") || [];
  const inProgressComplaints = complaints?.filter((complaint: any) => complaint.status === "in_progress") || [];
  const resolvedComplaints = complaints?.filter((complaint: any) => complaint.status === "resolved") || [];

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath={location} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mb-6">
            <h1 data-testid="title-complaints" className="text-2xl font-bold text-foreground mb-2">Tenant Complaints</h1>
            <p className="text-muted-foreground">View and respond to complaints from your tenants.</p>
          </div>

          {isLoading ? (
            <div data-testid="loading-complaints" className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-muted-foreground">Loading complaints...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* New Complaints */}
              {pendingComplaints.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold mb-4 text-destructive">
                    New Complaints ({pendingComplaints.length})
                  </h2>
                  <div className="space-y-4">
                    {pendingComplaints.map((complaint: any) => (
                      <Card key={complaint.id} data-testid={`complaint-card-${complaint.id}`} className="border-destructive/20">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <h3 data-testid={`complaint-title-${complaint.id}`} className="font-semibold text-card-foreground">
                                  {complaint.title}
                                </h3>
                                <Badge className={getStatusBadge(complaint.status)}>
                                  {complaint.status.replace("_", " ")}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">
                                <strong>Student User</strong> - Room N/A
                              </p>
                              <p className="text-sm text-card-foreground mb-3">{complaint.description}</p>
                              <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                                <span className="flex items-center">
                                  <Tag className="w-3 h-3 mr-1" />
                                  <span className={`px-2 py-1 rounded-full text-xs ${getCategoryColor(complaint.category)}`}>
                                    {complaint.category}
                                  </span>
                                </span>
                                <span className="flex items-center">
                                  <Calendar className="w-3 h-3 mr-1" />
                                  {new Date(complaint.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-3">
                            <Input
                              data-testid={`input-response-${complaint.id}`}
                              placeholder="Type your response..."
                              value={responses[complaint.id] || ""}
                              onChange={(e) => handleResponseChange(complaint.id, e.target.value)}
                              className="flex-1"
                            />
                            <Button
                              data-testid={`button-reply-${complaint.id}`}
                              onClick={() => handleReply(complaint.id)}
                              disabled={!responses[complaint.id]?.trim() || updateComplaintMutation.isPending}
                            >
                              <Send className="w-4 h-4 mr-1" />
                              Reply
                            </Button>
                            <Button
                              data-testid={`button-mark-progress-${complaint.id}`}
                              variant="outline"
                              onClick={() => updateComplaintMutation.mutate({ complaintId: complaint.id, status: "in_progress" })}
                              disabled={updateComplaintMutation.isPending}
                            >
                              Mark In Progress
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* In Progress Complaints */}
              {inProgressComplaints.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold mb-4 text-chart-3">
                    In Progress ({inProgressComplaints.length})
                  </h2>
                  <div className="space-y-4">
                    {inProgressComplaints.map((complaint: any) => (
                      <Card key={complaint.id} data-testid={`progress-complaint-${complaint.id}`} className="border-chart-3/20">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <h3 className="font-semibold text-card-foreground">{complaint.title}</h3>
                                <Badge className={getStatusBadge(complaint.status)}>
                                  {complaint.status.replace("_", " ")}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">
                                <strong>Student User</strong> - Room N/A
                              </p>
                              <p className="text-sm text-card-foreground mb-3">{complaint.description}</p>
                              <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                                <span className="flex items-center">
                                  <Tag className="w-3 h-3 mr-1" />
                                  <span className={`px-2 py-1 rounded-full text-xs ${getCategoryColor(complaint.category)}`}>
                                    {complaint.category}
                                  </span>
                                </span>
                                <span className="flex items-center">
                                  <Calendar className="w-3 h-3 mr-1" />
                                  {new Date(complaint.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>

                          {complaint.ownerResponse && (
                            <div className="border-l-4 border-primary pl-4 bg-accent/5 rounded-r p-4 mb-4">
                              <p className="text-sm text-card-foreground font-medium mb-1">Your Response:</p>
                              <p className="text-sm text-muted-foreground mb-2">{complaint.ownerResponse}</p>
                              {complaint.responseDate && (
                                <p className="text-xs text-muted-foreground">
                                  {new Date(complaint.responseDate).toLocaleString()}
                                </p>
                              )}
                            </div>
                          )}

                          <div className="flex items-center space-x-3">
                            <Input
                              data-testid={`input-followup-${complaint.id}`}
                              placeholder="Add follow-up response..."
                              value={responses[complaint.id] || ""}
                              onChange={(e) => handleResponseChange(complaint.id, e.target.value)}
                              className="flex-1"
                            />
                            <Button
                              data-testid={`button-followup-${complaint.id}`}
                              variant="outline"
                              onClick={() => handleReply(complaint.id)}
                              disabled={!responses[complaint.id]?.trim() || updateComplaintMutation.isPending}
                            >
                              <Send className="w-4 h-4 mr-1" />
                              Reply
                            </Button>
                            <Button
                              data-testid={`button-resolve-${complaint.id}`}
                              className="bg-chart-2 hover:bg-chart-2/90"
                              onClick={() => handleMarkResolved(complaint.id)}
                              disabled={updateComplaintMutation.isPending}
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Mark Resolved
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Resolved Complaints */}
              {resolvedComplaints.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold mb-4 text-chart-2">
                    Resolved ({resolvedComplaints.length})
                  </h2>
                  <div className="space-y-4">
                    {resolvedComplaints.slice(0, 5).map((complaint: any) => (
                      <Card key={complaint.id} data-testid={`resolved-complaint-${complaint.id}`} className="border-chart-2/20">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <h3 className="font-medium text-card-foreground">{complaint.title}</h3>
                              <p className="text-sm text-muted-foreground">
                                Student User - Resolved on {complaint.resolvedDate ? new Date(complaint.resolvedDate).toLocaleDateString() : "N/A"}
                              </p>
                            </div>
                            <Badge className={getStatusBadge(complaint.status)}>
                              Resolved
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {complaints?.length === 0 && (
                <Card>
                  <CardContent className="p-8 text-center">
                    <div className="text-muted-foreground">
                      <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p className="text-lg mb-2">No complaints yet</p>
                      <p className="text-sm">Tenant complaints will appear here when they file issues.</p>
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
