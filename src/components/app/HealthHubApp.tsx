"use client";

import { AuthProvider } from "@/context/AuthContext";
import { AppShell } from "@/components/layout/AppShell";

export function HealthHubApp() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
