import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, Users, Wifi, Car, Shield } from "lucide-react";
import type { PgListing } from "@/types/schema";

interface PgCardProps {
  pg: PgListing;
  onRequestJoin?: (pgId: string) => void;
  onViewDetails?: (pgId: string) => void;
  showActions?: boolean;
}

export function PgCard({ pg, onRequestJoin, onViewDetails, showActions = true }: PgCardProps) {
  const amenityIcons: { [key: string]: any } = {
    wifi: Wifi,
    parking: Car,
    security: Shield,
  };

  const getGenderBadgeColor = (policy: string) => {
    switch (policy) {
      case 'male': return 'bg-blue-100 text-blue-800';
      case 'female': return 'bg-pink-100 text-pink-800';
      case 'coed': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow" data-testid={`card-pg-${pg.id}`}>
      {/* Image placeholder - in real app would use pg.images */}
      <div className="w-full h-48 bg-muted flex items-center justify-center">
        <span className="text-muted-foreground">PG Image</span>
      </div>
      
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-lg" data-testid={`text-pg-title-${pg.id}`}>{pg.title}</h3>
          <Badge className={getGenderBadgeColor(pg.genderPolicy)}>
            {pg.genderPolicy === 'coed' ? 'Co-ed' : pg.genderPolicy.charAt(0).toUpperCase() + pg.genderPolicy.slice(1)}
          </Badge>
        </div>
        
        <div className="flex items-center text-muted-foreground mb-2">
          <MapPin className="w-4 h-4 mr-1" />
          <span className="text-sm" data-testid={`text-pg-location-${pg.id}`}>{pg.location}, {pg.city}</span>
        </div>

        <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
          <div className="flex items-center">
            <Users className="w-4 h-4 mr-1" />
            <span>Capacity: {pg.capacity}</span>
          </div>
          <div className="flex items-center text-chart-2">
            <span>{pg.availableRooms} available</span>
          </div>
        </div>

        {pg.amenities && Array.isArray(pg.amenities) && (
          <div className="flex flex-wrap gap-2 mb-4">
            {(pg.amenities as string[]).map((amenity, index) => {
              const Icon = amenityIcons[amenity.toLowerCase()] || Wifi;
              return (
                <Badge key={index} variant="outline" className="text-xs">
                  <Icon className="w-3 h-3 mr-1" />
                  {amenity}
                </Badge>
              );
            })}
          </div>
        )}

        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-bold text-primary" data-testid={`text-pg-price-${pg.id}`}>₹{pg.price}</span>
            <span className="text-sm text-muted-foreground">/month</span>
          </div>
          
          {showActions && (
            <div className="flex space-x-2">
              {onRequestJoin && (
                <Button 
                  onClick={() => onRequestJoin(pg.id)}
                  size="sm"
                  data-testid={`button-request-join-${pg.id}`}
                >
                  Request to Join
                </Button>
              )}
              {onViewDetails && (
                <Button 
                  variant="outline" 
                  onClick={() => onViewDetails(pg.id)}
                  size="sm"
                  data-testid={`button-view-details-${pg.id}`}
                >
                  View Details
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
