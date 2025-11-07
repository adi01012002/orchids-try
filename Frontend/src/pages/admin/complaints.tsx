import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import Sidebar from "@/components/layout/sidebar";
import { useLocation } from "wouter";
import { getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Search, AlertTriangle, Calendar, Tag, CheckCircle, MessageSquare } from "lucide-react";

export default function AdminComplaints() {
  const [location] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const { data: complaints, isLoading } = useQuery({
    queryKey: ["/api/complaints"],
    enabled: true,
  });

  const updateComplaintMutation = useMutation({
    mutationFn: async ({ complaintId, status, response }: { complaintId: string; status: string; response?: string }) => {
      const responseData = await fetch(`/api/complaints/${complaintId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ status, response }),
      });
      if (!responseData.ok) throw new Error("Failed to update complaint");
      return responseData.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/complaints"] });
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

  const filteredComplaints = complaints?.filter((complaint: any) => {
    const matchesSearch = complaint.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         complaint.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || complaint.status === statusFilter;
    const matchesCategory = categoryFilter === "all" || complaint.category === categoryFilter;
    
    return matchesSearch && matchesStatus && matchesCategory;
  }) || [];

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

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "text-destructive";
      case "high":
        return "text-chart-3";
      default:
        return "text-muted-foreground";
    }
  };

  const handleEscalate = (complaintId: string) => {
    updateComplaintMutation.mutate({ 
      complaintId, 
      status: "in_progress",
      response: "This complaint has been escalated to admin for review." 
    });
  };

  const handleClose = (complaintId: string) => {
    updateComplaintMutation.mutate({ 
      complaintId, 
      status: "resolved" 
    });
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath={location} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mb-6">
            <h1 data-testid="title-complaints" className="text-2xl font-bold text-foreground mb-2">Complaint Management</h1>
            <p className="text-muted-foreground">Review and moderate complaints across the platform.</p>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      data-testid="input-search"
                      placeholder="Search complaints by title or description..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="w-48">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger data-testid="select-status-filter">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-48">
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger data-testid="select-category-filter">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      <SelectItem value="water">Water</SelectItem>
                      <SelectItem value="electricity">Electricity</SelectItem>
                      <SelectItem value="cleanliness">Cleanliness</SelectItem>
                      <SelectItem value="food">Food</SelectItem>
                      <SelectItem value="internet">Internet</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                      <SelectItem value="security">Security</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Complaint Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Complaints</p>
                    <p data-testid="stat-total-complaints" className="text-2xl font-bold text-card-foreground">
                      {complaints?.length || 0}
                    </p>
                  </div>
                  <MessageSquare className="text-primary text-2xl" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Pending</p>
                    <p data-testid="stat-pending-complaints" className="text-2xl font-bold text-card-foreground">
                      {complaints?.filter((complaint: any) => complaint.status === "pending").length || 0}
                    </p>
                  </div>
                  <AlertTriangle className="text-destructive text-2xl" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">In Progress</p>
                    <p data-testid="stat-progress-complaints" className="text-2xl font-bold text-card-foreground">
                      {complaints?.filter((complaint: any) => complaint.status === "in_progress").length || 0}
                    </p>
                  </div>
                  <AlertTriangle className="text-chart-3 text-2xl" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Resolved</p>
                    <p data-testid="stat-resolved-complaints" className="text-2xl font-bold text-card-foreground">
                      {complaints?.filter((complaint: any) => complaint.status === "resolved").length || 0}
                    </p>
                  </div>
                  <CheckCircle className="text-chart-2 text-2xl" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Complaints List */}
          <Card>
            <CardHeader>
              <CardTitle>All Complaints</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div data-testid="loading-complaints" className="text-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                  <p className="mt-4 text-muted-foreground">Loading complaints...</p>
                </div>
              ) : filteredComplaints.length > 0 ? (
                <div className="space-y-4">
                  {filteredComplaints.map((complaint: any) => (
                    <Card key={complaint.id} data-testid={`complaint-card-${complaint.id}`} className="border">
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
                              {complaint.priority !== "normal" && (
                                <Badge variant="outline" className={getPriorityColor(complaint.priority)}>
                                  {complaint.priority}
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              <strong>Student:</strong> Student User | <strong>PG:</strong> PG Property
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
                            <p className="text-sm text-card-foreground font-medium mb-1">Owner Response:</p>
                            <p className="text-sm text-muted-foreground mb-2">{complaint.ownerResponse}</p>
                            {complaint.responseDate && (
                              <p className="text-xs text-muted-foreground">
                                {new Date(complaint.responseDate).toLocaleString()}
                              </p>
                            )}
                          </div>
                        )}

                        <div className="flex items-center space-x-3">
                          {complaint.status === "pending" && (
                            <Button
                              data-testid={`button-escalate-${complaint.id}`}
                              variant="outline"
                              size="sm"
                              onClick={() => handleEscalate(complaint.id)}
                              disabled={updateComplaintMutation.isPending}
                            >
                              Escalate
                            </Button>
                          )}
                          {complaint.status !== "resolved" && (
                            <Button
                              data-testid={`button-close-${complaint.id}`}
                              className="bg-chart-2 hover:bg-chart-2/90"
                              size="sm"
                              onClick={() => handleClose(complaint.id)}
                              disabled={updateComplaintMutation.isPending}
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Mark Resolved
                            </Button>
                          )}
                          <Button
                            data-testid={`button-details-${complaint.id}`}
                            variant="outline"
                            size="sm"
                          >
                            View Details
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg mb-2">No complaints found</p>
                  <p className="text-sm">No complaints match your current filters.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
