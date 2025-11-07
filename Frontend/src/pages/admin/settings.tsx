import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Sidebar from "@/components/layout/sidebar";
import { useLocation } from "wouter";
import { getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Settings, Shield, Mail, Bell, Database, Globe, Palette } from "lucide-react";

export default function AdminSettings() {
  const [location] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [platformSettings, setPlatformSettings] = useState({
    siteName: "PG Manager",
    siteDescription: "Complete solution for managing paying guest accommodations",
    contactEmail: "admin@pgmanager.com",
    supportPhone: "+91 9876543210",
    maintenanceMode: false,
    registrationEnabled: true,
    autoApproveListings: false,
    maxListingsPerOwner: 10,
    defaultCurrency: "INR",
    timezone: "Asia/Kolkata",
  });

  const [emailSettings, setEmailSettings] = useState({
    smtpHost: "smtp.gmail.com",
    smtpPort: "587",
    smtpUsername: "",
    smtpPassword: "",
    enableEmailNotifications: true,
    emailSignature: "Best regards,\nPG Manager Team",
  });

  const [notificationSettings, setNotificationSettings] = useState({
    newUserNotification: true,
    newListingNotification: true,
    complaintNotification: true,
    paymentNotification: false,
    systemAlerts: true,
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (settings: any) => {
      // In a real app, this would be an API call to update settings
      // For now, we'll simulate the API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      return settings;
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Settings updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update settings",
        variant: "destructive",
      });
    },
  });

  const handlePlatformSettingsChange = (field: string, value: any) => {
    setPlatformSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleEmailSettingsChange = (field: string, value: any) => {
    setEmailSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleNotificationSettingsChange = (field: string, value: boolean) => {
    setNotificationSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSavePlatformSettings = () => {
    updateSettingsMutation.mutate({ type: "platform", data: platformSettings });
  };

  const handleSaveEmailSettings = () => {
    updateSettingsMutation.mutate({ type: "email", data: emailSettings });
  };

  const handleSaveNotificationSettings = () => {
    updateSettingsMutation.mutate({ type: "notification", data: notificationSettings });
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath={location} />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mb-6">
            <h1 data-testid="title-settings" className="text-2xl font-bold text-foreground mb-2">Platform Settings</h1>
            <p className="text-muted-foreground">Configure and manage platform-wide settings.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Platform Configuration */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Globe className="w-5 h-5 mr-2" />
                  Platform Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="siteName">Site Name</Label>
                  <Input
                    id="siteName"
                    data-testid="input-site-name"
                    value={platformSettings.siteName}
                    onChange={(e) => handlePlatformSettingsChange("siteName", e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="siteDescription">Site Description</Label>
                  <Textarea
                    id="siteDescription"
                    data-testid="textarea-site-description"
                    value={platformSettings.siteDescription}
                    onChange={(e) => handlePlatformSettingsChange("siteDescription", e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="contactEmail">Contact Email</Label>
                    <Input
                      id="contactEmail"
                      data-testid="input-contact-email"
                      type="email"
                      value={platformSettings.contactEmail}
                      onChange={(e) => handlePlatformSettingsChange("contactEmail", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="supportPhone">Support Phone</Label>
                    <Input
                      id="supportPhone"
                      data-testid="input-support-phone"
                      value={platformSettings.supportPhone}
                      onChange={(e) => handlePlatformSettingsChange("supportPhone", e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="maintenanceMode">Maintenance Mode</Label>
                    <Switch
                      id="maintenanceMode"
                      data-testid="switch-maintenance-mode"
                      checked={platformSettings.maintenanceMode}
                      onCheckedChange={(checked) => handlePlatformSettingsChange("maintenanceMode", checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="registrationEnabled">Allow New Registrations</Label>
                    <Switch
                      id="registrationEnabled"
                      data-testid="switch-registration-enabled"
                      checked={platformSettings.registrationEnabled}
                      onCheckedChange={(checked) => handlePlatformSettingsChange("registrationEnabled", checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="autoApproveListings">Auto-approve New Listings</Label>
                    <Switch
                      id="autoApproveListings"
                      data-testid="switch-auto-approve"
                      checked={platformSettings.autoApproveListings}
                      onCheckedChange={(checked) => handlePlatformSettingsChange("autoApproveListings", checked)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="maxListingsPerOwner">Max Listings per Owner</Label>
                    <Input
                      id="maxListingsPerOwner"
                      data-testid="input-max-listings"
                      type="number"
                      value={platformSettings.maxListingsPerOwner}
                      onChange={(e) => handlePlatformSettingsChange("maxListingsPerOwner", parseInt(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="timezone">Timezone</Label>
                    <Select value={platformSettings.timezone} onValueChange={(value) => handlePlatformSettingsChange("timezone", value)}>
                      <SelectTrigger data-testid="select-timezone">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Asia/Kolkata">Asia/Kolkata (IST)</SelectItem>
                        <SelectItem value="UTC">UTC</SelectItem>
                        <SelectItem value="America/New_York">America/New_York (EST)</SelectItem>
                        <SelectItem value="Europe/London">Europe/London (GMT)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button 
                  data-testid="button-save-platform"
                  onClick={handleSavePlatformSettings}
                  disabled={updateSettingsMutation.isPending}
                  className="w-full"
                >
                  {updateSettingsMutation.isPending ? "Saving..." : "Save Platform Settings"}
                </Button>
              </CardContent>
            </Card>

            {/* Email Configuration */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Mail className="w-5 h-5 mr-2" />
                  Email Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="smtpHost">SMTP Host</Label>
                    <Input
                      id="smtpHost"
                      data-testid="input-smtp-host"
                      value={emailSettings.smtpHost}
                      onChange={(e) => handleEmailSettingsChange("smtpHost", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="smtpPort">SMTP Port</Label>
                    <Input
                      id="smtpPort"
                      data-testid="input-smtp-port"
                      value={emailSettings.smtpPort}
                      onChange={(e) => handleEmailSettingsChange("smtpPort", e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="smtpUsername">SMTP Username</Label>
                  <Input
                    id="smtpUsername"
                    data-testid="input-smtp-username"
                    value={emailSettings.smtpUsername}
                    onChange={(e) => handleEmailSettingsChange("smtpUsername", e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="smtpPassword">SMTP Password</Label>
                  <Input
                    id="smtpPassword"
                    data-testid="input-smtp-password"
                    type="password"
                    value={emailSettings.smtpPassword}
                    onChange={(e) => handleEmailSettingsChange("smtpPassword", e.target.value)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="enableEmailNotifications">Enable Email Notifications</Label>
                  <Switch
                    id="enableEmailNotifications"
                    data-testid="switch-email-notifications"
                    checked={emailSettings.enableEmailNotifications}
                    onCheckedChange={(checked) => handleEmailSettingsChange("enableEmailNotifications", checked)}
                  />
                </div>

                <div>
                  <Label htmlFor="emailSignature">Email Signature</Label>
                  <Textarea
                    id="emailSignature"
                    data-testid="textarea-email-signature"
                    value={emailSettings.emailSignature}
                    onChange={(e) => handleEmailSettingsChange("emailSignature", e.target.value)}
                    rows={4}
                  />
                </div>

                <Button 
                  data-testid="button-save-email"
                  onClick={handleSaveEmailSettings}
                  disabled={updateSettingsMutation.isPending}
                  className="w-full"
                >
                  {updateSettingsMutation.isPending ? "Saving..." : "Save Email Settings"}
                </Button>
              </CardContent>
            </Card>

            {/* Notification Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Bell className="w-5 h-5 mr-2" />
                  Notification Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="newUserNotification">New User Registration</Label>
                    <Switch
                      id="newUserNotification"
                      data-testid="switch-new-user"
                      checked={notificationSettings.newUserNotification}
                      onCheckedChange={(checked) => handleNotificationSettingsChange("newUserNotification", checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="newListingNotification">New PG Listing</Label>
                    <Switch
                      id="newListingNotification"
                      data-testid="switch-new-listing"
                      checked={notificationSettings.newListingNotification}
                      onCheckedChange={(checked) => handleNotificationSettingsChange("newListingNotification", checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="complaintNotification">New Complaints</Label>
                    <Switch
                      id="complaintNotification"
                      data-testid="switch-complaint"
                      checked={notificationSettings.complaintNotification}
                      onCheckedChange={(checked) => handleNotificationSettingsChange("complaintNotification", checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="paymentNotification">Payment Updates</Label>
                    <Switch
                      id="paymentNotification"
                      data-testid="switch-payment"
                      checked={notificationSettings.paymentNotification}
                      onCheckedChange={(checked) => handleNotificationSettingsChange("paymentNotification", checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="systemAlerts">System Alerts</Label>
                    <Switch
                      id="systemAlerts"
                      data-testid="switch-system-alerts"
                      checked={notificationSettings.systemAlerts}
                      onCheckedChange={(checked) => handleNotificationSettingsChange("systemAlerts", checked)}
                    />
                  </div>
                </div>

                <Button 
                  data-testid="button-save-notifications"
                  onClick={handleSaveNotificationSettings}
                  disabled={updateSettingsMutation.isPending}
                  className="w-full"
                >
                  {updateSettingsMutation.isPending ? "Saving..." : "Save Notification Settings"}
                </Button>
              </CardContent>
            </Card>

            {/* Security Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Shield className="w-5 h-5 mr-2" />
                  Security Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="twoFactorAuth">Two-Factor Authentication</Label>
                    <Switch
                      id="twoFactorAuth"
                      data-testid="switch-two-factor"
                      defaultChecked={false}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="passwordExpiry">Password Expiry (90 days)</Label>
                    <Switch
                      id="passwordExpiry"
                      data-testid="switch-password-expiry"
                      defaultChecked={false}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="loginAttempts">Limit Login Attempts</Label>
                    <Switch
                      id="loginAttempts"
                      data-testid="switch-login-attempts"
                      defaultChecked={true}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="sessionTimeout">Auto Session Timeout</Label>
                    <Switch
                      id="sessionTimeout"
                      data-testid="switch-session-timeout"
                      defaultChecked={true}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="sessionDuration">Session Duration (minutes)</Label>
                  <Input
                    id="sessionDuration"
                    data-testid="input-session-duration"
                    type="number"
                    defaultValue="60"
                  />
                </div>

                <Button data-testid="button-save-security" variant="outline" className="w-full">
                  Save Security Settings
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* System Information */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Database className="w-5 h-5 mr-2" />
                System Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-medium mb-2">Application Info</h4>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <div>Version: 1.0.0</div>
                    <div>Build: 2024.02.07</div>
                    <div>Environment: Production</div>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Database</h4>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <div>Status: Connected</div>
                    <div>Type: PostgreSQL</div>
                    <div>Last Backup: 2 hours ago</div>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Server</h4>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <div>Uptime: 15 days</div>
                    <div>Memory: 2.1GB / 4GB</div>
                    <div>Storage: 45GB / 100GB</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
