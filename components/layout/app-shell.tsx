import { getCurrentUser } from "@/lib/auth";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

export async function AppShell({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <Sidebar />
      <Topbar user={user} />
      <main className="px-4 py-6 lg:pl-72 lg:pr-6">{children}</main>
    </div>
  );
}
