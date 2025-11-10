// app/(user)/settings/page.tsx
import { auth } from "@/auth";
import { redirect } from "next/navigation";
// import any UI components you might need (e.g., Card, Separator)

export default async function SettingsPage() {
  const session = await auth();

  // Basic authentication check (ensures only logged-in users see settings)
  if (!session?.user?.id) {
    redirect("/api/auth/signin"); 
  }

  return (
    <div className="container mx-auto p-8 max-w-2xl">
      <h1 className="text-4xl font-bold mb-6">Account Settings</h1>
      
      <p className="text-lg text-muted-foreground mb-8">
        Manage your preferences, security, and notification settings.
      </p>

      {/* ---------------------------------------------------- */}
      {/* Static Settings Sections */}
      {/* ---------------------------------------------------- */}
      
      <div className="space-y-8">
        {/* Theme Setting Example (Placeholder) */}
        <div className="bg-card p-6 rounded-lg border">
          <h2 className="text-2xl font-semibold mb-2">Display & Theme</h2>
          <p className="text-sm text-muted-foreground">Change how the platform looks (e.g., Dark Mode, Light Mode).</p>
          {/* In a real app, this would be a client component with a Switch */}
          <div className="mt-4">
             <span className="font-medium">Current Theme: Dark</span>
          </div>
        </div>
        
        {/* Notifications Setting Example (Placeholder) */}
        <div className="bg-card p-6 rounded-lg border">
          <h2 className="text-2xl font-semibold mb-2">Notifications</h2>
          <p className="text-sm text-muted-foreground">Control which emails and alerts you receive.</p>
          <div className="mt-4">
             <span className="font-medium">Quiz Completion Alerts: Enabled</span>
          </div>
        </div>
      </div>
    </div>
  );
}