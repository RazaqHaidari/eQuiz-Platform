// app/(user)/profile/page.tsx

import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import UserProfileForm from '@/components/UserProfileForm';// We will create this component next

export default async function ProfilePage() {
  const session = await auth();

  // 1. Authentication Check: Ensure the user is logged in
  if (!session?.user?.id) {
    // Redirect to sign-in page if not authenticated
    redirect("/api/auth/signin"); 
  }

  // 2. Fetch User Data: Retrieve the user's full profile from Drizzle
  const user = await db.query.users.findFirst({
    where: eq(users.id, session.user.id),
    // Select specific fields to pass to the client
    columns: {
      id: true,
      name: true,
      email: true,
      image: true,
      // Add any other profile fields (e.g., bio, location)
    },
  });

  if (!user) {
    // Should not happen if authentication is correct, but handles edge case
    return <div className="p-8 text-center text-red-500">Error: User data not found.</div>;
  }

  return (
    <div className="container mx-auto p-8 max-w-2xl">
      <h1 className="text-4xl font-bold mb-6">User Profile</h1>
      <p className="text-lg text-muted-foreground mb-8">
        Manage your personal information and account settings.
      </p>
      
      {/* 3. Render the Form Component */}
      <UserProfileForm initialData={user} />
    </div>
  );
}