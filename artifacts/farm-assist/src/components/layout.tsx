import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { LayoutDashboard, PlusCircle, History, CloudRain, Settings, LogOut, Sprout } from "lucide-react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { logout } = useAuth();

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/analysis/new", label: "New Analysis", icon: PlusCircle },
    { href: "/analysis/history", label: "History", icon: History },
    { href: "/weather", label: "Weather", icon: CloudRain },
  ];

  return (
    <div className="min-h-screen flex w-full bg-background text-foreground">
      <aside className="w-64 border-r border-sidebar-border bg-sidebar flex flex-col">
        <div className="p-6 flex items-center gap-3">
          <Sprout className="w-8 h-8 text-primary" />
          <span className="font-bold text-xl tracking-tight text-sidebar-foreground">FarmAssist</span>
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href || (item.href !== "/dashboard" && location.startsWith(item.href));
            return (
              <Link 
                key={item.href} 
                href={item.href} 
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${isActive ? "bg-primary text-primary-foreground font-medium" : "text-sidebar-foreground hover:bg-sidebar-accent"}`} 
                data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-sidebar-border space-y-2">
          <Link 
            href="/settings" 
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${location === "/settings" ? "bg-primary text-primary-foreground font-medium" : "text-sidebar-foreground hover:bg-sidebar-accent"}`} 
            data-testid="nav-settings"
          >
            <Settings className="w-5 h-5" />
            Settings
          </Link>
          <button 
            onClick={logout} 
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sidebar-foreground hover:bg-sidebar-accent hover:text-destructive cursor-pointer" 
            data-testid="btn-logout"
          >
            <LogOut className="w-5 h-5" />
            Log out
          </button>
        </div>
      </aside>
      <main className="flex-1 flex flex-col min-h-0 overflow-hidden bg-background">
        <div className="flex-1 overflow-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}