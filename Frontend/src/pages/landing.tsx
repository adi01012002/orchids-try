import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Home, UserCheck, Building, Shield, Check } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/10">
      {/* Navigation */}
      <nav className="bg-background/80 backdrop-blur-md border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <Home className="text-primary text-2xl" />
              <h1 className="text-xl font-bold text-foreground">PG Manager</h1>
            </div>
            <div className="space-x-4">
              <Link href="/login">
                <Button variant="ghost" data-testid="button-login">Login</Button>
              </Link>
              <Link href="/register">
                <Button data-testid="button-register">Register</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-foreground mb-4">Simplify PG Management</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Complete solution for managing paying guest accommodations, bookings, payments, and tenant relationships.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {/* Student Card */}
          <Card className="hover:shadow-md transition-shadow" data-testid="card-student-features">
            <CardContent className="p-8 text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserCheck className="text-primary text-2xl" />
              </div>
              <h3 className="text-xl font-semibold text-card-foreground mb-2">For Students</h3>
              <p className="text-muted-foreground mb-6">
                Find the perfect PG, manage payments, and communicate with owners seamlessly.
              </p>
              <ul className="text-sm text-muted-foreground text-left space-y-2 mb-6">
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-chart-2 mr-2" />
                  Search & filter PGs
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-chart-2 mr-2" />
                  Request to join
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-chart-2 mr-2" />
                  Payment tracking
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-chart-2 mr-2" />
                  File complaints
                </li>
              </ul>
              <Link href="/register?role=student">
                <Button className="w-full" data-testid="button-student-demo">
                  Get Started as Student
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Owner Card */}
          <Card className="hover:shadow-md transition-shadow" data-testid="card-owner-features">
            <CardContent className="p-8 text-center">
              <div className="bg-chart-2/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Building className="text-chart-2 text-2xl" />
              </div>
              <h3 className="text-xl font-semibold text-card-foreground mb-2">For PG Owners</h3>
              <p className="text-muted-foreground mb-6">
                Manage listings, tenants, payments, and complaints from one dashboard.
              </p>
              <ul className="text-sm text-muted-foreground text-left space-y-2 mb-6">
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-chart-2 mr-2" />
                  Manage PG listings
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-chart-2 mr-2" />
                  Handle requests
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-chart-2 mr-2" />
                  Record payments
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-chart-2 mr-2" />
                  Resolve complaints
                </li>
              </ul>
              <Link href="/register?role=owner">
                <Button className="w-full bg-chart-2 hover:bg-chart-2/90" data-testid="button-owner-demo">
                  Get Started as Owner
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Admin Card */}
          <Card className="hover:shadow-md transition-shadow" data-testid="card-admin-features">
            <CardContent className="p-8 text-center">
              <div className="bg-chart-3/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="text-chart-3 text-2xl" />
              </div>
              <h3 className="text-xl font-semibold text-card-foreground mb-2">For Admins</h3>
              <p className="text-muted-foreground mb-6">
                Oversee the entire platform, manage users, and moderate content.
              </p>
              <ul className="text-sm text-muted-foreground text-left space-y-2 mb-6">
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-chart-2 mr-2" />
                  User management
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-chart-2 mr-2" />
                  Content moderation
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-chart-2 mr-2" />
                  Platform oversight
                </li>
                <li className="flex items-center">
                  <Check className="w-4 h-4 text-chart-2 mr-2" />
                  Analytics & reports
                </li>
              </ul>
              <Link href="/register?role=admin">
                <Button className="w-full bg-chart-3 hover:bg-chart-3/90" data-testid="button-admin-demo">
                  Get Started as Admin
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <Link href="/register">
            <Button size="lg" className="text-lg font-semibold" data-testid="button-get-started">
              Get Started
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
