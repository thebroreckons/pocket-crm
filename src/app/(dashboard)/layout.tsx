import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardSidebar } from "./_components/DashboardSidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const user = {
    name: session.user.name || "User",
    email: session.user.email || "",
    image: session.user.image || null,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardSidebar user={user}>{children}</DashboardSidebar>
    </div>
  );
}
