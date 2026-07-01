import { Bell, Search, User } from "lucide-react";
import { useAuth } from "@/auth/useAuth";
import { cn } from "@/lib/utils";

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function AppHeader({ title, subtitle, actions }: AppHeaderProps) {
  const { user } = useAuth();

  return (
    <header className="flex h-16 items-center justify-between border-b border-[hsl(var(--color-border))] bg-card/60 px-6 backdrop-blur-sm">
      {/* Title */}
      <div>
        <h1 className="text-lg font-bold text-primary leading-none">{title}</h1>
        {subtitle && (
          <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
        )}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">
        {actions && <div className="flex items-center gap-2 mr-2">{actions}</div>}

        {/* Search trigger */}
        <button className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-[hsl(var(--color-muted-bg)/0.15)] hover:text-foreground transition-colors">
          <Search size={16} />
        </button>

        {/* Notifications */}
        <button className="relative flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-[hsl(var(--color-muted-bg)/0.15)] hover:text-foreground transition-colors">
          <Bell size={16} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#0C969C]" />
        </button>

        {/* Avatar */}
        <div className={cn(
          "flex h-8 w-8 items-center justify-center rounded-full",
          "bg-[hsl(var(--color-primary)/0.2)] text-primary text-xs font-bold",
        )}>
          {user?.name?.charAt(0).toUpperCase() ?? <User size={14} />}
        </div>
      </div>
    </header>
  );
}