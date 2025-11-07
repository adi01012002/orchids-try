import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Complaint } from "";
import { Calendar, Tag, AlertTriangle } from "lucide-react";

interface ComplaintCardProps {
  complaint: Complaint;
  onRespond?: (complaintId: string) => void;
  onResolve?: (complaintId: string) => void;
  onView?: (complaintId: string) => void;
  showActions?: boolean;
  showOwnerResponse?: boolean;
}

export default function ComplaintCard({ 
  complaint, 
  onRespond, 
  onResolve, 
  onView,
  showActions = true,
  showOwnerResponse = true 
}: ComplaintCardProps) {
  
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

  return (
    <Card data-testid={`complaint-card-${complaint.id}`} className="overflow-hidden">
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
              {complaint.priority && complaint.priority !== "normal" && (
                <Badge variant="outline" className={getPriorityColor(complaint.priority)}>
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  {complaint.priority}
                </Badge>
              )}
            </div>
            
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

        {showOwnerResponse && complaint.ownerResponse && (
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

        {complaint.resolvedDate && (
          <div className="border-l-4 border-chart-2 pl-4 bg-chart-2/5 rounded-r p-3 mb-4">
            <p className="text-sm text-chart-2 font-medium">
              Resolved on {new Date(complaint.resolvedDate).toLocaleDateString()}
            </p>
          </div>
        )}

        {showActions && (
          <div className="flex items-center space-x-3">
            {onRespond && complaint.status !== "resolved" && (
              <Button
                data-testid={`button-respond-${complaint.id}`}
                variant="outline"
                size="sm"
                onClick={() => onRespond(complaint.id)}
              >
                Respond
              </Button>
            )}
            
            {onResolve && complaint.status !== "resolved" && (
              <Button
                data-testid={`button-resolve-${complaint.id}`}
                size="sm"
                className="bg-chart-2 hover:bg-chart-2/90"
                onClick={() => onResolve(complaint.id)}
              >
                Mark Resolved
              </Button>
            )}
            
            {onView && (
              <Button
                data-testid={`button-view-${complaint.id}`}
                variant="outline"
                size="sm"
                onClick={() => onView(complaint.id)}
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
