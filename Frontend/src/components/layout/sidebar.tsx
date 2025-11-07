import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  Home, 
  Search, 
  Send, 
  CreditCard, 
  AlertTriangle, 
  User,
  Building,
  Inbox,
  Users,
  BarChart3,
  Shield,
  Settings,
  LogOut,
  List
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  currentPath: string;
}

export default function Sidebar({ currentPath }: SidebarProps) {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  if (!user) return null;

  const getNavItems = () => {
    switch (user.role) {
      case "student":
        return [
          { icon: Home, label: "Dashboard", path: "/student/dashboard" },
          { icon: Search, label: "Find PGs", path: "/student/search" },
          { icon: Send, label: "My Requests", path: "/student/requests" },
          { icon: CreditCard, label: "Payments", path: "/student/payments" },
          { icon: AlertTriangle, label: "Complaints", path: "/student/complaints" },
          { icon: User, label: "Profile", path: "/student/profile" },
        ];
      case "owner":
        return [
          { icon: Home, label: "Dashboard", path: "/owner/dashboard" },
          { icon: List, label: "My PGs", path: "/owner/listings" },
          { icon: Inbox, label: "Requests", path: "/owner/requests" },
          { icon: Users, label: "Tenants", path: "/owner/tenants" },
          { icon: CreditCard, label: "Payments", path: "/owner/payments" },
          { icon: AlertTriangle, label: "Complaints", path: "/owner/complaints" },
          { icon: User, label: "Profile", path: "/owner/profile" },
        ];
      case "admin":
        return [
          { icon: BarChart3, label: "Dashboard", path: "/admin/dashboard" },
          { icon: Users, label: "User Management", path: "/admin/users" },
          { icon: Building, label: "PG Listings", path: "/admin/listings" },
          { icon: AlertTriangle, label: "Complaints", path: "/admin/complaints" },
          { icon: BarChart3, label: "Reports", path: "/admin/reports" },
          { icon: Settings, label: "Settings", path: "/admin/settings" },
        ];
      default:
        return [];
    }
  };

  const getUserIcon = () => {
    switch (user.role) {
      case "student":
        return User;
      case "owner":
        return Building;
      case "admin":
        return Shield;
      default:
        return User;
    }
  };

  const UserIcon = getUserIcon();
  const navItems = getNavItems();

  return (
    <div className="sidebar bg-card border-r border-border flex-shrink-0 w-64 h-screen">
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center">
            <UserIcon className="w-5 h-5" />
          </div>
          <div>
            <div data-testid="text-username" className="font-medium text-card-foreground">{user.name}</div>
            <div className="text-sm text-muted-foreground capitalize">{user.role}</div>
          </div>
        </div>
      </div>

      <nav className="p-4">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;
            
            return (
              <li key={item.path}>
                <button
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => setLocation(item.path)}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-lg flex items-center space-x-3 transition-colors",
                    isActive 
                      ? "bg-accent text-accent-foreground" 
                      : "text-card-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="absolute bottom-4 left-4 right-4">
        <Button
          data-testid="button-logout"
          variant="ghost"
          className="w-full justify-center"
          onClick={logout}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );
}
