// components/UserProfileForm.tsx
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSession } from 'next-auth/react'; // Use this hook if needed for client-side updates

// Define the type for the data received from the server
interface UserData {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
}

export default function UserProfileForm({ initialData }: { initialData: UserData }) {
  const [name, setName] = useState(initialData.name || '');
  const [email] = useState(initialData.email || ''); // Email usually can't be changed
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // 🎯 Here you would call a Server Action or API Route to update the user data
    // Example: await updateProfileAction({ name }); 
    
    console.log("Updating profile with name:", name);
    // You would add actual error/success handling here
    
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-card p-6 rounded-lg border">
      <div>
        <Label htmlFor="name">Name</Label>
        <Input 
          id="name" 
          value={name} 
          onChange={(e) => setName(e.target.value)} 
          placeholder="Your full name" 
          disabled={loading}
        />
      </div>
      
      <div>
        <Label htmlFor="email">Email Address (Read-Only)</Label>
        <Input 
          id="email" 
          value={email} 
          readOnly 
          disabled 
          className="text-muted-foreground"
        />
      </div>
      
      <div>
        <Label htmlFor="userId">User ID</Label>
        <Input 
          id="userId" 
          value={initialData.id} 
          readOnly 
          disabled 
          className="text-muted-foreground"
        />
      </div>
      
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Saving...' : 'Save Changes'}
      </Button>
    </form>
  );
}