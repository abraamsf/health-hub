"use client";

import { useAuth } from "@/context/AuthContext";
import { AuthScreens } from "@/components/auth/AuthScreens";
import { HeartRateDashboard } from "@/components/heartrate/HeartRateDashboard";

export function AppShell() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="w-8 h-8 border-2 border-[#c9607a] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <AuthScreens />;
  }

  return <HeartRateDashboard />;
}
