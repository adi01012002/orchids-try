import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, IndianRupee, Users, Wifi, Car, Shield, Utensils, Star } from "lucide-react";
import type { PgListing } from "@/types/schema";

interface PgCardProps {
  listing: PgListing;
  onRequest?: (pgId: string) => void;
  onView?: (pgId: string) => void;
  showActions?: boolean;
}

export default function PgCard({ listing, onRequest, onView, showActions = true }: PgCardProps) {
  const getGenderPolicyBadge = (genderPolicy: string) => {
    switch (genderPolicy) {
      case "male_only":
        return { text: "Male Only", className: "bg-primary/10 text-primary" };
      case "female_only":
        return { text: "Female Only", className: "bg-chart-5/10 text-chart-5" };
      case "co_ed":
        return { text: "Co-ed", className: "bg-chart-3/10 text-chart-3" };
      default:
        return { text: "Any", className: "bg-muted text-muted-foreground" };
    }
  };

  const genderBadge = getGenderPolicyBadge(listing.genderPolicy);

  const getAmenityIcon = (amenity: string) => {
    switch (amenity.toLowerCase()) {
      case "wifi":
        return <Wifi className="w-3 h-3" />;
      case "parking":
        return <Car className="w-3 h-3" />;
      case "security":
        return <Shield className="w-3 h-3" />;
      case "food":
      case "food_included":
        return <Utensils className="w-3 h-3" />;
      default:
        return null;
    }
  };

  return (
    <Card data-testid={`pg-card-${listing.id}`} className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative">
        <img 
          src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=240" 
          alt={listing.title}
          className="w-full h-48 object-cover"
        />
        <div className="absolute top-4 right-4">
          <Badge className={genderBadge.className}>
            {genderBadge.text}
          </Badge>
        </div>
        {listing.availableRooms > 0 && (
          <div className="absolute bottom-4 left-4">
            <Badge className="bg-chart-2/90 text-white">
              {listing.availableRooms} rooms available
            </Badge>
          </div>
        )}
      </div>
      
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 data-testid={`pg-title-${listing.id}`} className="font-semibold text-lg text-card-foreground line-clamp-1">
            {listing.title}
          </h3>
          <div className="text-right">
            <div className="flex items-center text-2xl font-bold text-primary">
              <IndianRupee className="w-5 h-5" />
              <span data-testid={`pg-rent-${listing.id}`}>
                {typeof listing.price === 'number' ? listing.price.toLocaleString() : listing.price}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">per month</p>
          </div>
        </div>

        <div className="flex items-center text-muted-foreground mb-3">
          <MapPin className="w-4 h-4 mr-1" />
          <span className="text-sm">{listing.location}, {listing.city}</span>
        </div>

        <div className="flex items-center space-x-4 mb-3 text-sm text-muted-foreground">
          <div className="flex items-center">
            <Users className="w-4 h-4 mr-1" />
            <span>Capacity: {listing.capacity}</span>
          </div>
          <div className="flex items-center">
            <Star className="w-4 h-4 mr-1 text-chart-3" />
            <span>4.2 (48 reviews)</span>
          </div>
        </div>

        {listing.amenities && listing.amenities.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {listing.amenities.slice(0, 4).map((amenity, index) => (
              <div key={index} className="flex items-center bg-muted text-muted-foreground px-2 py-1 rounded text-xs">
                {getAmenityIcon(amenity)}
                <span className="ml-1 capitalize">{amenity.replace("_", " ")}</span>
              </div>
            ))}
            {listing.amenities.length > 4 && (
              <div className="bg-muted text-muted-foreground px-2 py-1 rounded text-xs">
                +{listing.amenities.length - 4} more
              </div>
            )}
          </div>
        )}

        {listing.description && (
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {listing.description}
          </p>
        )}

        {showActions && (
          <div className="flex space-x-2">
            {onRequest && (
              <Button
                data-testid={`button-request-${listing.id}`}
                onClick={() => onRequest(listing.id)}
                className="flex-1"
                disabled={listing.availableRooms === 0}
              >
                {listing.availableRooms === 0 ? "No Rooms Available" : "Request to Join"}
              </Button>
            )}
            {onView && (
              <Button
                data-testid={`button-view-${listing.id}`}
                variant="outline"
                onClick={() => onView(listing.id)}
                className="flex-1"
              >
                View Details
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
