import { useGetProfile } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { User, Mail, Shield, Calendar } from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "@/hooks/use-auth";

export default function Settings() {
  const { data: profile, isLoading } = useGetProfile();
  const { logout } = useAuth();

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account profile and preferences.</p>
      </div>

      {isLoading ? (
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent className="space-y-6">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </CardContent>
        </Card>
      ) : profile ? (
        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>Your personal details and account status.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            
            <div className="space-y-2">
              <Label className="text-muted-foreground flex items-center gap-2">
                <User className="w-4 h-4" /> Full Name
              </Label>
              <Input value={profile.name} readOnly className="bg-muted/50 text-foreground font-medium" />
            </div>

            <div className="space-y-2">
              <Label className="text-muted-foreground flex items-center gap-2">
                <Mail className="w-4 h-4" /> Email Address
              </Label>
              <Input value={profile.email} readOnly className="bg-muted/50 text-foreground font-medium" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-muted-foreground flex items-center gap-2">
                  <Shield className="w-4 h-4" /> Account Role
                </Label>
                <div className="h-10 px-3 py-2 rounded-md bg-muted/50 border capitalize font-medium">
                  {profile.role}
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-muted-foreground flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> Member Since
                </Label>
                <div className="h-10 px-3 py-2 rounded-md bg-muted/50 border font-medium">
                  {format(new Date(profile.createdAt), "MMM d, yyyy")}
                </div>
              </div>
            </div>

            <div className="pt-6 border-t flex justify-end">
              <Button variant="destructive" onClick={logout}>
                Log out of all devices
              </Button>
            </div>

          </CardContent>
        </Card>
      ) : (
        <div className="text-center text-muted-foreground py-12">Failed to load profile</div>
      )}
    </div>
  );
}