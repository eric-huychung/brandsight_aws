"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import AnalyticsDashboard from "@/components/analytics-dashboard";
import { TopNav } from "@/components/top-nav";
import { Footer } from "@/components/footer";

export default function DashboardPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [isCheckingRole, setIsCheckingRole] = useState(true);

  useEffect(() => {
    if (!isLoaded) return;

    if (!user) {
      // User is not authenticated, redirect to home page where they can sign in
      router.push("/");
      return;
    }

    // Extract role from Clerk metadata
    const metadata = user.publicMetadata || {};
    const role = (metadata.role as string) || "client";

    // If admin, redirect to admin dashboard
    if (role === "admin") {
      router.push("/admin");
      return;
    }

    // If not admin, show client dashboard
    setIsCheckingRole(false);
  }, [isLoaded, user, router]);

  if (!isLoaded || isCheckingRole) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Only render dashboard if user is authenticated and role check is complete
  if (!user) {
    return null;
  }

  const userId = user.id;

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav />
      <main className="flex-1">
        <AnalyticsDashboard userId={userId} />
      </main>
      <Footer />
    </div>
  );
}
