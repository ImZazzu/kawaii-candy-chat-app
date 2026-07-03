import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function PersonasLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  return (
    <div className="container mx-auto min-w-0 px-4 py-6">
      <div className="mx-auto min-w-0 max-w-2xl">{children}</div>
    </div>
  );
}
