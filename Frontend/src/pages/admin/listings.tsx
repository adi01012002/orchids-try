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
import { Search, MapPin, IndianRupee, Users, CheckCircle, Ban, Eye } from "lucide-react";

export default function AdminListings() {
  const [location] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: listings, isLoading } = useQuery({
    queryKey: ["/api/admin/listings"],
    enabled: true,
  });

  const updateListingStatusMutation = useMutation({
    mutationFn: async ({ listingId, isActive }: { listingId: string; isActive: boolean }) => {
      const response = await fetch(`/api/pg-listings/${listingId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ isActive }),
      });
      if (!response.ok) throw new Error("Failed to update listing status");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/listings"] });
      toast({
        title: "Success",
        description: "Listing status updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update listing status",
        variant: "destructive",
      });
    },
  });

  const filteredListings = listings?.filter((listing: any) => {
    const matchesSearch = listing.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         listing.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         listing.area.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || 
                         (statusFilter === "active" && listing.isActive) ||
                         (statusFilter === "inactive" && !listing.isActive);
    
    return matchesSearch && matchesStatus;
  }) || [];

  const getStatusBadge = (isActive: boolean) => {
    return isActive ? "bg-chart-2/10 text-chart-2" : "bg-destructive/10 text-destructive";
  };

  const getGenderPolicyBadge = (genderPolicy: string) => {
    const variants = {
      male_only: "bg-primary/10 text-primary",
      female_only: "bg-chart-5/10 text-chart-5",
      co_ed: "bg-chart-3/10 text-chart-3",
    };
    return variants[genderPolicy as keyof typeof variants] || variants.co_ed;
  };

  const formatGenderPolicy = (policy: string) => {
    switch (policy) {
      case "male_only":
        return "Male Only";
      case "female_only":
        return "Female Only";
      case "co_ed":
        return "Co-ed";
      default:
        return policy;
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath={location} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mb-6">
            <h1 data-testid="title-listings" className="text-2xl font-bold text-foreground mb-2">PG Listings Management</h1>
            <p className="text-muted-foreground">Review and moderate PG listings on the platform.</p>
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
                      placeholder="Search by PG name, city, or area..."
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
                      <SelectItem value="all">All Listings</SelectItem>
                      <SelectItem value="active">Active Only</SelectItem>
                      <SelectItem value="inactive">Inactive Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Listing Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Listings</p>
                    <p data-testid="stat-total-listings" className="text-2xl font-bold text-card-foreground">
                      {listings?.length || 0}
                    </p>
                  </div>
                  <Eye className="text-primary text-2xl" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active Listings</p>
                    <p data-testid="stat-active-listings" className="text-2xl font-bold text-card-foreground">
                      {listings?.filter((listing: any) => listing.isActive).length || 0}
                    </p>
                  </div>
                  <CheckCircle className="text-chart-2 text-2xl" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Inactive Listings</p>
                    <p data-testid="stat-inactive-listings" className="text-2xl font-bold text-card-foreground">
                      {listings?.filter((listing: any) => !listing.isActive).length || 0}
                    </p>
                  </div>
                  <Ban className="text-destructive text-2xl" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Available Rooms</p>
                    <p data-testid="stat-available-rooms" className="text-2xl font-bold text-card-foreground">
                      {listings?.reduce((sum: number, listing: any) => sum + listing.availableRooms, 0) || 0}
                    </p>
                  </div>
                  <Users className="text-chart-3 text-2xl" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Listings Table */}
          <Card>
            <CardHeader>
              <CardTitle>All PG Listings</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div data-testid="loading-listings" className="p-8 text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                  <p className="mt-4 text-muted-foreground">Loading listings...</p>
                </div>
              ) : filteredListings.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-4 font-medium text-muted-foreground">PG Details</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Location</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Rent</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Capacity</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Gender Policy</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredListings.map((listing: any) => (
                        <tr key={listing.id} data-testid={`listing-row-${listing.id}`}>
                          <td className="p-4">
                            <div>
                              <div data-testid={`listing-title-${listing.id}`} className="font-medium text-card-foreground">
                                {listing.title}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                Created: {new Date(listing.createdAt).toLocaleDateString()}
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center text-muted-foreground">
                              <MapPin className="w-4 h-4 mr-1" />
                              <span>{listing.area}, {listing.city}</span>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center font-medium text-card-foreground">
                              <IndianRupee className="w-4 h-4 mr-1" />
                              <span>{listing.rent.toLocaleString()}</span>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="text-sm">
                              <div className="font-medium text-card-foreground">
                                {listing.capacity} total
                              </div>
                              <div className="text-muted-foreground">
                                {listing.availableRooms} available
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <Badge className={getGenderPolicyBadge(listing.genderPolicy)}>
                              {formatGenderPolicy(listing.genderPolicy)}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <Badge className={getStatusBadge(listing.isActive)}>
                              {listing.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className="flex space-x-2">
                              <Button
                                data-testid={`button-toggle-status-${listing.id}`}
                                variant={listing.isActive ? "destructive" : "default"}
                                size="sm"
                                onClick={() => updateListingStatusMutation.mutate({ 
                                  listingId: listing.id, 
                                  isActive: !listing.isActive 
                                })}
                                disabled={updateListingStatusMutation.isPending}
                              >
                                {listing.isActive ? (
                                  <>
                                    <Ban className="w-4 h-4 mr-1" />
                                    Deactivate
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle className="w-4 h-4 mr-1" />
                                    Activate
                                  </>
                                )}
                              </Button>
                              <Button
                                data-testid={`button-view-details-${listing.id}`}
                                variant="outline"
                                size="sm"
                              >
                                <Eye className="w-4 h-4 mr-1" />
                                View
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground">
                  <Eye className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg mb-2">No listings found</p>
                  <p className="text-sm">No PG listings match your current filters.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
