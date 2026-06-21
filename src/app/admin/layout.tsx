import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const adminEmails = process.env.ADMIN_EMAILS?.split(",").map((e) => e.trim()) ?? [];
  const isAdmin =
    session?.user?.role === "admin" ||
    (session?.user?.email && adminEmails.includes(session.user.email));

  if (!isAdmin) {
    redirect("/login");
  }

  return <AdminShell>{children}</AdminShell>;
}
