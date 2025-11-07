import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import Sidebar from "@/components/layout/sidebar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useLocation } from "wouter";
import { getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Plus, AlertTriangle, Calendar, Tag } from "lucide-react";

export default function StudentComplaints() {
  const [location] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [complaintForm, setComplaintForm] = useState({
    title: "",
    description: "",
    category: "",
    priority: "normal",
  });

  const { data: complaints, isLoading } = useQuery({
    queryKey: ["/api/complaints/student"],
    enabled: true,
  });

  const createComplaintMutation = useMutation({
    mutationFn: async (complaintData: any) => {
      const response = await fetch("/api/complaints", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify(complaintData),
      });
      if (!response.ok) throw new Error("Failed to create complaint");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/complaints/student"] });
      setIsDialogOpen(false);
      setComplaintForm({ title: "", description: "", category: "", priority: "normal" });
      toast({
        title: "Success",
        description: "Complaint filed successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to file complaint",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createComplaintMutation.mutate(complaintForm);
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

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath={location} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 data-testid="title-complaints" className="text-2xl font-bold text-foreground mb-2">Complaints</h1>
              <p className="text-muted-foreground">File and track complaints about your PG.</p>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-file-complaint">
                  <Plus className="w-4 h-4 mr-2" />
                  File Complaint
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>File New Complaint</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select value={complaintForm.category} onValueChange={(value) => setComplaintForm(prev => ({ ...prev, category: value }))}>
                      <SelectTrigger data-testid="select-category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="water">Water Supply</SelectItem>
                        <SelectItem value="electricity">Electricity</SelectItem>
                        <SelectItem value="cleanliness">Cleanliness</SelectItem>
                        <SelectItem value="food">Food Quality</SelectItem>
                        <SelectItem value="internet">Internet/WiFi</SelectItem>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                        <SelectItem value="security">Security</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      data-testid="input-title"
                      placeholder="Brief title for your complaint"
                      value={complaintForm.title}
                      onChange={(e) => setComplaintForm(prev => ({ ...prev, title: e.target.value }))}
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      data-testid="textarea-description"
                      placeholder="Describe the issue in detail..."
                      rows={4}
                      value={complaintForm.description}
                      onChange={(e) => setComplaintForm(prev => ({ ...prev, description: e.target.value }))}
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="priority">Priority Level</Label>
                    <Select value={complaintForm.priority} onValueChange={(value) => setComplaintForm(prev => ({ ...prev, priority: value }))}>
                      <SelectTrigger data-testid="select-priority">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Button 
                    data-testid="button-submit-complaint"
                    type="submit" 
                    className="w-full"
                    disabled={createComplaintMutation.isPending}
                  >
                    {createComplaintMutation.isPending ? "Filing..." : "Submit Complaint"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {isLoading ? (
            <div data-testid="loading-complaints" className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-muted-foreground">Loading complaints...</p>
            </div>
          ) : complaints?.length ? (
            <div className="space-y-4">
              {complaints.map((complaint: any) => (
                <Card key={complaint.id} data-testid={`complaint-card-${complaint.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 data-testid={`complaint-title-${complaint.id}`} className="font-semibold text-card-foreground mb-1">
                          {complaint.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2">{complaint.description}</p>
                        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                          <span className="flex items-center">
                            <Tag className="w-3 h-3 mr-1" />
                            <span className={`px-2 py-1 rounded-full text-xs ${getCategoryColor(complaint.category)}`}>
                              {complaint.category}
                            </span>
                          </span>
                          <span className="flex items-center">
                            <Calendar className="w-3 h-3 mr-1" />
                            {new Date(complaint.createdAt).toDateString()}
                          </span>
                        </div>
                      </div>
                      <Badge 
                        data-testid={`complaint-status-${complaint.id}`}
                        className={getStatusBadge(complaint.status)}
                      >
                        {complaint.status.replace("_", " ")}
                      </Badge>
                    </div>
                    
                    {complaint.ownerResponse && (
                      <div className="border-l-4 border-primary pl-4 bg-accent/5 rounded-r p-4">
                        <p className="text-sm text-card-foreground font-medium mb-1">Owner Response:</p>
                        <p className="text-sm text-muted-foreground mb-2">{complaint.ownerResponse}</p>
                        {complaint.responseDate && (
                          <p className="text-xs text-muted-foreground">
                            {new Date(complaint.responseDate).toLocaleString()}
                          </p>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="text-muted-foreground">
                  <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg mb-2">No complaints filed</p>
                  <p className="text-sm">You haven't filed any complaints yet.</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
