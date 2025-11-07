import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import Sidebar from "@/components/layout/sidebar";
import { useLocation } from "wouter";
import { Star, MapPin, Wifi, Car, Shield, Utensils, Bed, Dumbbell } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function StudentSearch() {
  const [location] = useLocation();
  const { toast } = useToast();
  const [filters, setFilters] = useState({
    city: "",
    area: "",
    minRent: "",
    maxRent: "",
    genderPolicy: "",
    amenities: [] as string[],
  });

  const { data: listings, isLoading } = useQuery({
    queryKey: ["/api/pg-listings", filters],
    enabled: true,
  });

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleAmenityToggle = (amenity: string) => {
    setFilters(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const handleRequest = async (pgId: string) => {
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          pgId,
          message: "I am interested in joining this PG. Please consider my application.",
        }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Request sent successfully",
        });
      } else {
        throw new Error("Failed to send request");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send request",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath={location} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mb-6">
            <h1 data-testid="title-search" className="text-2xl font-bold text-foreground mb-2">Find PGs</h1>
            <p className="text-muted-foreground">Search and discover the perfect PG for your needs.</p>
          </div>

          {/* Search and Filters */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div>
                  <Label>Location</Label>
                  <Input
                    data-testid="input-location"
                    placeholder="Enter city or area"
                    value={filters.city}
                    onChange={(e) => handleFilterChange("city", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Budget Range</Label>
                  <Select value={filters.maxRent} onValueChange={(value) => handleFilterChange("maxRent", value)}>
                    <SelectTrigger data-testid="select-budget">
                      <SelectValue placeholder="Select budget" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5000">₹3,000 - ₹5,000</SelectItem>
                      <SelectItem value="8000">₹5,000 - ₹8,000</SelectItem>
                      <SelectItem value="12000">₹8,000 - ₹12,000</SelectItem>
                      <SelectItem value="999999">₹12,000+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Gender</Label>
                  <Select value={filters.genderPolicy} onValueChange={(value) => handleFilterChange("genderPolicy", value)}>
                    <SelectTrigger data-testid="select-gender">
                      <SelectValue placeholder="Any" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male_only">Male Only</SelectItem>
                      <SelectItem value="female_only">Female Only</SelectItem>
                      <SelectItem value="co_ed">Co-ed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button data-testid="button-search" className="w-full">Search PGs</Button>
                </div>
              </div>

              {/* Amenities Filter */}
              <div className="border-t border-border pt-4">
                <h3 className="text-sm font-medium mb-3">Amenities</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { id: "wifi", label: "WiFi", icon: Wifi },
                    { id: "parking", label: "Parking", icon: Car },
                    { id: "security", label: "Security", icon: Shield },
                    { id: "food", label: "Food Included", icon: Utensils },
                    { id: "laundry", label: "Laundry", icon: Bed },
                    { id: "gym", label: "Gym", icon: Dumbbell },
                  ].map((amenity) => {
                    const Icon = amenity.icon;
                    return (
                      <div key={amenity.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={amenity.id}
                          data-testid={`checkbox-${amenity.id}`}
                          checked={filters.amenities.includes(amenity.id)}
                          onCheckedChange={() => handleAmenityToggle(amenity.id)}
                        />
                        <Label htmlFor={amenity.id} className="flex items-center space-x-1">
                          <Icon className="w-4 h-4" />
                          <span>{amenity.label}</span>
                        </Label>
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Search Results */}
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 data-testid="search-results-title" className="text-lg font-semibold">
                Search Results ({listings?.length || 0} PGs found)
              </h3>
              <Select>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Sort by: Relevance" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="relevance">Relevance</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                  <SelectItem value="rating">Rating</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isLoading ? (
              <div data-testid="loading-results" className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                <p className="mt-4 text-muted-foreground">Loading PGs...</p>
              </div>
            ) : listings?.length ? (
              <div className="space-y-6">
                {listings.map((pg: any) => (
                  <Card key={pg.id} data-testid={`pg-card-${pg.id}`} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex space-x-6">
                        <img 
                          src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200" 
                          alt={pg.title}
                          className="w-48 h-36 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-2">
                            <h4 data-testid={`pg-title-${pg.id}`} className="text-xl font-semibold">{pg.title}</h4>
                            <div className="text-right">
                              <p data-testid={`pg-price-${pg.id}`} className="text-2xl font-bold text-primary">₹{pg.rent}</p>
                              <p className="text-sm text-muted-foreground">per month</p>
                            </div>
                          </div>
                          <p className="text-muted-foreground mb-2 flex items-center">
                            <MapPin className="w-4 h-4 mr-1" />
                            {pg.area}, {pg.city}
                          </p>
                          <div className="flex items-center space-x-4 mb-3">
                            <div className="flex text-chart-3">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} className="w-4 h-4 fill-current" />
                              ))}
                              <span className="ml-1 text-sm text-muted-foreground">4.2 (48 reviews)</span>
                            </div>
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              pg.genderPolicy === "male_only" ? "bg-chart-2/10 text-chart-2" :
                              pg.genderPolicy === "female_only" ? "bg-chart-5/10 text-chart-5" :
                              "bg-primary/10 text-primary"
                            }`}>
                              {pg.genderPolicy === "male_only" ? "Male Only" :
                               pg.genderPolicy === "female_only" ? "Female Only" : "Co-ed"}
                            </span>
                            <span className="bg-accent/10 text-accent-foreground px-2 py-1 rounded-full text-xs">
                              {pg.availableRooms} rooms available
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-2 mb-4">
                            {pg.amenities?.slice(0, 5).map((amenity: string) => (
                              <span key={amenity} className="bg-muted text-muted-foreground px-2 py-1 rounded text-xs">
                                {amenity}
                              </span>
                            ))}
                          </div>
                          <div className="flex space-x-3">
                            <Button
                              data-testid={`button-request-${pg.id}`}
                              onClick={() => handleRequest(pg.id)}
                            >
                              Request to Join
                            </Button>
                            <Button variant="outline">View Details</Button>
                            <Button variant="link">Contact Owner</Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div data-testid="no-results" className="text-center py-8">
                <p className="text-muted-foreground">No PGs found matching your criteria</p>
                <Button className="mt-4" onClick={() => setFilters({ city: "", area: "", minRent: "", maxRent: "", genderPolicy: "", amenities: [] })}>
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
