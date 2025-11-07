import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Home, Bell, User, LogOut, Settings } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();

  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase();
  };

  const handleNavigation = (path: string) => {
    setLocation(path);
  };

  return (
    <nav className="bg-card border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <button 
                onClick={() => handleNavigation("/")}
                className="flex items-center space-x-2"
                data-testid="navbar-logo"
              >
                <Home className="text-primary text-2xl" />
                <h1 className="text-xl font-bold text-foreground">PG Manager</h1>
              </button>
            </div>
          </div>

          {user ? (
            <div className="flex items-center space-x-4">
              <nav className="hidden md:block">
                <div className="ml-10 flex items-baseline space-x-4">
                  <button
                    data-testid="nav-dashboard"
                    onClick={() => handleNavigation("/dashboard")}
                    className="text-muted-foreground hover:text-primary px-3 py-2 rounded-md text-sm font-medium transition-colors"
                  >
                    Dashboard
                  </button>
                  
                  {user.role === "student" && (
                    <>
                      <button
                        data-testid="nav-search"
                        onClick={() => handleNavigation("/student/search")}
                        className="text-muted-foreground hover:text-primary px-3 py-2 rounded-md text-sm font-medium transition-colors"
                      >
                        Search PGs
                      </button>
                      <button
                        data-testid="nav-requests"
                        onClick={() => handleNavigation("/student/requests")}
                        className="text-muted-foreground hover:text-primary px-3 py-2 rounded-md text-sm font-medium transition-colors"
                      >
                        My Requests
                      </button>
                      <button
                        data-testid="nav-payments"
                        onClick={() => handleNavigation("/student/payments")}
                        className="text-muted-foreground hover:text-primary px-3 py-2 rounded-md text-sm font-medium transition-colors"
                      >
                        Payments
                      </button>
                    </>
                  )}

                  {user.role === "owner" && (
                    <>
                      <button
                        data-testid="nav-listings"
                        onClick={() => handleNavigation("/owner/listings")}
                        className="text-muted-foreground hover:text-primary px-3 py-2 rounded-md text-sm font-medium transition-colors"
                      >
                        My Listings
                      </button>
                      <button
                        data-testid="nav-tenants"
                        onClick={() => handleNavigation("/owner/tenants")}
                        className="text-muted-foreground hover:text-primary px-3 py-2 rounded-md text-sm font-medium transition-colors"
                      >
                        Tenants
                      </button>
                    </>
                  )}

                  {user.role === "admin" && (
                    <>
                      <button
                        data-testid="nav-users"
                        onClick={() => handleNavigation("/admin/users")}
                        className="text-muted-foreground hover:text-primary px-3 py-2 rounded-md text-sm font-medium transition-colors"
                      >
                        Users
                      </button>
                      <button
                        data-testid="nav-reports"
                        onClick={() => handleNavigation("/admin/reports")}
                        className="text-muted-foreground hover:text-primary px-3 py-2 rounded-md text-sm font-medium transition-colors"
                      >
                        Reports
                      </button>
                    </>
                  )}
                </div>
              </nav>

              <Button variant="ghost" size="sm" data-testid="button-notifications">
                <Bell className="w-4 h-4" />
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center space-x-2" data-testid="dropdown-user-menu">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback>
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium hidden md:block">{user.name}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem
                    data-testid="dropdown-profile"
                    onClick={() => handleNavigation(`/${user.role}/profile`)}
                  >
                    <User className="w-4 h-4 mr-2" />
                    Profile
                  </DropdownMenuItem>
                  
                  {user.role === "admin" && (
                    <DropdownMenuItem
                      data-testid="dropdown-settings"
                      onClick={() => handleNavigation("/admin/settings")}
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Settings
                    </DropdownMenuItem>
                  )}
                  
                  <DropdownMenuItem
                    data-testid="dropdown-logout"
                    onClick={logout}
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <Button
                data-testid="button-login"
                variant="ghost"
                onClick={() => handleNavigation("/login")}
              >
                Login
              </Button>
              <Button
                data-testid="button-register"
                onClick={() => handleNavigation("/register")}
              >
                Register
              </Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
