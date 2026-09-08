"use client";
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function OrganizerLoginRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/login?role=ORGANIZER');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center space-y-3">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Redirecting to Organizer Portal...</p>
      </div>
    </div>
  );
}
