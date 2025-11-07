import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export default function Header() {
  const { pathname } = useLocation();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetch("/api/auth/user", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setUser(d.user || null))
      .catch(() => {});
  }, [pathname]);

  const signInGoogle = () => {
    window.location.href = "/api/auth/google";
  };
  const signInLinkedIn = () => {
    window.location.href = "/api/auth/linkedin";
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    window.location.href = "/";
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-md bg-gradient-to-br from-primary to-fuchsia-500"></div>
          <span className="font-extrabold tracking-tight text-lg">Unified Hub</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/dashboard">Workspace</NavLink>
        </nav>
        <div className="flex items-center gap-2">
          {!user ? (
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={signInGoogle}>Sign in with Google</Button>
              <Button onClick={signInLinkedIn} className="hidden sm:inline-flex">LinkedIn</Button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              {user.avatar ? (
                <img src={user.avatar} alt="avatar" className="h-8 w-8 rounded-full" />
              ) : (
                <div className="h-8 w-8 rounded-full bg-muted"></div>
              )}
              <span className="hidden sm:block text-sm">{user.name || user.email || "User"}</span>
              <Button variant="outline" size="sm" onClick={logout}>Logout</Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function NavLink({ to, children }: { to: string; children: any }) {
  const { pathname } = useLocation();
  const active = pathname === to;
  return (
    <Link
      to={to}
      className={cn("transition-colors hover:text-foreground/80", active ? "text-foreground" : "text-foreground/60")}
    >
      {children}
    </Link>
  );
}
