"use client";

import { usePathname } from "next/navigation";
import AdminSidebar from "./AdminSidebar";
import { Toaster } from "sonner";

// Public auth pages: rendered without the admin sidebar layout
const AUTH_ROUTES = ["/admin/login", "/admin/forgot-password"];

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + "/")
  );

  if (isAuthPage) {
    return <div className="min-h-screen bg-white text-gray-900">{children}</div>;
  }

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900">
      <AdminSidebar />
      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto px-8 py-10">{children}</div>
      </main>
      <Toaster
        position="top-right"
        richColors
        toastOptions={{
          style: { fontFamily: "inherit", fontSize: "13px" },
        }}
      />
    </div>
  );
}