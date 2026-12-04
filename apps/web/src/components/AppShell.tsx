import { NavLink, Outlet } from "react-router-dom";
import { Home, UserRound, Video, Settings, LogOut } from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

const links = [
  { to: "/app", label: "Home", icon: Home, end: true },
  { to: "/app/connect", label: "Random Connect", icon: Video },
  { to: "/app/profile", label: "Profile", icon: UserRound },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

export function AppShell() {
  const { profile, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-campus">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col md:flex-row">
        <aside className="glass border-b border-white/5 md:w-64 md:border-b-0 md:border-r">
          <div className="flex items-center justify-between px-5 py-5 md:block">
            <div>
              <p className="text-display text-2xl tracking-tight text-ink">Campus Connect</p>
              <p className="mt-1 text-xs text-muted">Your Campus. Your People.</p>
            </div>
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => void signOut()}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-muted transition hover:bg-white/5 hover:text-ink",
                    isActive && "bg-white/8 text-ink",
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap">{label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="mt-auto hidden border-t border-white/5 p-4 md:block">
            <p className="truncate text-sm font-medium text-ink">{profile?.displayName ?? "Student"}</p>
            <p className="truncate text-xs text-muted">{profile?.department ?? "CCET"}</p>
            <Button variant="ghost" size="sm" className="mt-3 w-full justify-start" onClick={() => void signOut()}>
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          </div>
        </aside>
        <main className="flex-1 px-4 py-6 md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
