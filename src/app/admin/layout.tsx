import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/lib/auth";
import AdminNav from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/admin");
  if (session.user.role !== "ADMIN") redirect("/");

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50">
      <div className="container-page py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
              Admin CRM
            </p>
            <h1 className="text-2xl font-extrabold text-ink">
              MAG Sports Arena
            </h1>
          </div>
          <Link href="/" className="btn-outline text-sm">
            <ArrowLeft className="h-4 w-4" /> Back to site
          </Link>
        </div>

        <AdminNav
          items={[
            { href: "/admin", label: "Overview", icon: "dashboard" },
            { href: "/admin/calendar", label: "Calendar", icon: "calendarDays" },
            { href: "/admin/bookings", label: "Bookings", icon: "calendar" },
            { href: "/admin/gallery", label: "Gallery", icon: "images" },
          ]}
        />

        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
