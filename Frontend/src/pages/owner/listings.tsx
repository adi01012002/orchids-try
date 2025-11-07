import { useState, useEffect } from "react";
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
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Eye, MapPin, Users, IndianRupee } from "lucide-react";
import { pgApi } from "@/lib/pgApi";
import { useAuth } from "@/hooks/use-auth";

export default function OwnerListings() {
  const [location] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<any>(null);
  
  const [listingForm, setListingForm] = useState({
    title: "",
    description: "",
    address: "",
    city: "",
    area: "",
    rent: "",
    capacity: "",
    availableRooms: "",
    genderPolicy: "",
    amenities: [] as string[],
  });

  // Fetch listings
  const { data: listings = [], isLoading } = useQuery({
    queryKey: ["ownerListings", user?.id],
    queryFn: () => user?.id ? pgApi.getOwnerListings(user.id) : [],
    enabled: !!user?.id,
  });

  // Create listing mutation
  const createListingMutation = useMutation({
    mutationFn: (listingData: any) => pgApi.createListing(listingData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ownerListings", user?.id] });
      setIsDialogOpen(false);
      setListingForm({
        title: "",
        description: "",
        address: "",
        city: "",
        area: "",
        rent: "",
        capacity: "",
        availableRooms: "",
        genderPolicy: "",
        amenities: [],
      });
      toast({
        title: "Success",
        description: "PG listing created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create PG listing",
        variant: "destructive",
      });
    },
  });

  // Update listing mutation
  const updateListingMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      pgApi.updateListing(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ownerListings", user?.id] });
      setIsDialogOpen(false);
      setEditingListing(null);
      toast({
        title: "Success",
        description: "PG listing updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update PG listing",
        variant: "destructive",
      });
    },
  });

  // Delete listing mutation
  const deleteListingMutation = useMutation({
    mutationFn: (id: string) => pgApi.deleteListing(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ownerListings", user?.id] });
      toast({
        title: "Success",
        description: "PG listing deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete PG listing",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const listingData = {
      ...listingForm,
      rent: parseFloat(listingForm.rent),
      capacity: parseInt(listingForm.capacity, 10),
      availableRooms: parseInt(listingForm.availableRooms, 10),
    };

    if (editingListing) {
      updateListingMutation.mutate({ id: editingListing.id, data: listingData });
    } else {
      createListingMutation.mutate(listingData);
    }
  };

  const handleEdit = (listing: any) => {
    setEditingListing(listing);
    setListingForm({
      title: listing.title,
      description: listing.description,
      address: listing.address,
      city: listing.city,
      area: listing.area,
      rent: listing.rent.toString(),
      capacity: listing.capacity.toString(),
      availableRooms: listing.availableRooms.toString(),
      genderPolicy: listing.genderPolicy,
      amenities: [...listing.amenities],
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this listing?")) {
      deleteListingMutation.mutate(id);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setListingForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAmenityToggle = (amenity: string) => {
    setListingForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const amenitiesList = [
    "WiFi",
    "AC",
    "Food",
    "Laundry",
    "Power Backup",
    "Housekeeping",
    "Parking",
    "Gym",
    "Security",
  ];

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath={location} />
      
      <div className="flex-1 overflow-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">My PG Listings</h1>
            <p className="text-muted-foreground">Manage your PG listings and view their status</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditingListing(null)}>
                <Plus className="mr-2 h-4 w-4" /> Add New Listing
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingListing ? "Edit PG Listing" : "Add New PG Listing"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={listingForm.title}
                      onChange={(e) => handleInputChange("title", e.target.value)}
                      placeholder="PG Name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rent">Rent (₹/month)</Label>
                    <Input
                      id="rent"
                      type="number"
                      value={listingForm.rent}
                      onChange={(e) => handleInputChange("rent", e.target.value)}
                      placeholder="e.g., 8000"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={listingForm.city}
                      onChange={(e) => handleInputChange("city", e.target.value)}
                      placeholder="e.g., Mumbai"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="area">Area/Locality</Label>
                    <Input
                      id="area"
                      value={listingForm.area}
                      onChange={(e) => handleInputChange("area", e.target.value)}
                      placeholder="e.g., Andheri East"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Full Address</Label>
                    <Textarea
                      id="address"
                      value={listingForm.address}
                      onChange={(e) => handleInputChange("address", e.target.value)}
                      placeholder="Full address with landmark"
                      required
                      className="min-h-[80px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={listingForm.description}
                      onChange={(e) => handleInputChange("description", e.target.value)}
                      placeholder="Describe your PG in detail"
                      className="min-h-[80px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="capacity">Total Capacity</Label>
                    <Input
                      id="capacity"
                      type="number"
                      value={listingForm.capacity}
                      onChange={(e) => handleInputChange("capacity", e.target.value)}
                      placeholder="Total number of beds"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="availableRooms">Available Rooms/Beds</Label>
                    <Input
                      id="availableRooms"
                      type="number"
                      value={listingForm.availableRooms}
                      onChange={(e) => handleInputChange("availableRooms", e.target.value)}
                      placeholder="Available for booking"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Gender Policy</Label>
                    <Select
                      value={listingForm.genderPolicy}
                      onValueChange={(value) => handleInputChange("genderPolicy", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select gender policy" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male Only</SelectItem>
                        <SelectItem value="female">Female Only</SelectItem>
                        <SelectItem value="co-living">Co-living</SelectItem>
                        <SelectItem value="separate">Separate Floors</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Amenities</Label>
                  <div className="flex flex-wrap gap-2">
                    {amenitiesList.map((amenity) => (
                      <Button
                        key={amenity}
                        type="button"
                        variant={listingForm.amenities.includes(amenity) ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleAmenityToggle(amenity)}
                      >
                        {amenity}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createListingMutation.isPending || updateListingMutation.isPending}>
                    {editingListing ? "Update" : "Create"} Listing
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-12">
            <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Home className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-1">No PG Listings</h3>
            <p className="text-muted-foreground mb-6">Get started by adding your first PG listing</p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> Add PG Listing
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((listing: any) => (
              <Card key={listing.id} className="overflow-hidden">
                <div className="h-40 bg-muted">
                  {/* Placeholder for PG image */}
                  <div className="w-full h-full flex items-center justify-center bg-muted/50">
                    <Home className="h-12 w-12 text-muted-foreground" />
                  </div>
                </div>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{listing.title}</CardTitle>
                    <Badge variant="secondary" className="capitalize">
                      {listing.status || 'active'}
                    </Badge>
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span>{listing.area}, {listing.city}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Rent</p>
                      <div className="flex items-center font-medium">
                        <IndianRupee className="h-4 w-4 mr-1" />
                        {listing.rent.toLocaleString()}/month
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Available</p>
                      <div className="flex items-center font-medium">
                        <Users className="h-4 w-4 mr-1" />
                        {listing.availableRooms} of {listing.capacity} beds
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {listing.amenities.slice(0, 3).map((amenity: string) => (
                      <Badge key={amenity} variant="outline">
                        {amenity}
                      </Badge>
                    ))}
                    {listing.amenities.length > 3 && (
                      <Badge variant="outline">+{listing.amenities.length - 3} more</Badge>
                    )}
                  </div>
                  <div className="flex justify-between">
                    <Button variant="outline" size="sm" asChild>
                      <a href={`/pg/${listing.id}`} target="_blank" rel="noopener noreferrer">
                        <Eye className="h-4 w-4 mr-1" /> View
                      </a>
                    </Button>
                    <div className="space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(listing)}
                      >
                        <Edit className="h-4 w-4 mr-1" /> Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(listing.id)}
                        disabled={deleteListingMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        {deleteListingMutation.isPending ? 'Deleting...' : 'Delete'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
