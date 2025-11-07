import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Home, Search, FileText, CreditCard, AlertTriangle, User, Building, Users, Settings, LogOut } from "lucide-react";

export function Navigation() {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  if (!user) return null;

  const getNavItems = () => {
    switch (user.role) {
      case 'student':
        return [
          { href: '/student/dashboard', label: 'Dashboard', icon: Home },
          { href: '/student/search', label: 'Search PGs', icon: Search },
          { href: '/student/requests', label: 'My Requests', icon: FileText },
          { href: '/student/payments', label: 'Payments', icon: CreditCard },
          { href: '/student/complaints', label: 'Complaints', icon: AlertTriangle },
          { href: '/student/profile', label: 'Profile', icon: User },
        ];
      case 'owner':
        return [
          { href: '/owner/dashboard', label: 'Dashboard', icon: Home },
          { href: '/owner/listings', label: 'My PGs', icon: Building },
          { href: '/owner/requests', label: 'Requests', icon: FileText },
          { href: '/owner/tenants', label: 'Tenants', icon: Users },
          { href: '/owner/payments', label: 'Payments', icon: CreditCard },
          { href: '/owner/complaints', label: 'Complaints', icon: AlertTriangle },
          { href: '/owner/profile', label: 'Profile', icon: User },
        ];
      case 'admin':
        return [
          { href: '/admin/dashboard', label: 'Dashboard', icon: Home },
          { href: '/admin/users', label: 'Users', icon: Users },
          { href: '/admin/listings', label: 'PG Listings', icon: Building },
          { href: '/admin/complaints', label: 'Complaints', icon: AlertTriangle },
          { href: '/admin/reports', label: 'Reports', icon: FileText },
          { href: '/admin/settings', label: 'Settings', icon: Settings },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  return (
    <div className="w-64 bg-card border-r border-border flex flex-col h-screen">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <div className="font-medium text-card-foreground">{user.name}</div>
            <div className="text-sm text-muted-foreground capitalize">{user.role}</div>
          </div>
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="p-4 flex-1">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            return (
              <li key={item.href}>
                <Link href={item.href}>
                  <button
                    className={`w-full text-left px-3 py-2 rounded-lg flex items-center space-x-3 transition-colors ${
                      isActive
                        ? 'bg-accent text-accent-foreground'
                        : 'text-card-foreground hover:bg-accent hover:text-accent-foreground'
                    }`}
                    data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-border">
        <Button
          variant="ghost"
          onClick={logout}
          className="w-full justify-start"
          data-testid="button-logout"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );
}
