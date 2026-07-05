import { Bell, Search, User, LogOut } from "lucide-react";
import { useAuth } from "@/auth/useAuth";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle"; // تأكد من صحة مسار الملف بالنسبة لمكانه الحالي

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function AppHeader({ title, subtitle, actions }: AppHeaderProps) {
  const { user, logout } = useAuth(); // أضفنا دالة الـ logout هنا إذا كانت متوفرة لديك بالـ auth

  return (
    <header className="flex h-16 items-center justify-between border-b border-[hsl(var(--color-border))] bg-card/60 px-6 backdrop-blur-sm">
      {/* Title - جهة اليسار */}
      <div>
        <h1 className="text-lg font-bold text-primary leading-none">{title}</h1>
        {subtitle && (
          <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
        )}
      </div>

      {/* Right side - جهة اليمين أزرار التحكم */}
      <div className="flex items-center gap-2">
        {actions && <div className="flex items-center gap-2 mr-2">{actions}</div>}

        {/* 1. زر البحث الحالي لديك */}
        <button className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-[hsl(var(--color-muted-bg)/0.15)] hover:text-foreground transition-colors">
          <Search size={16} />
        </button>

        {/* 2. زر الإشعارات الحالي لديك */}
        <button className="relative flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-[hsl(var(--color-muted-bg)/0.15)] hover:text-foreground transition-colors">
          <Bell size={16} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#0C969C]" />
        </button>

        {/* 🟢 3. زر تبديل المود السحري الجديد (تم حقنه هنا بحجم متناسق) */}
        <div className="flex h-8 w-8 items-center justify-center">
          <ThemeToggle />
        </div>

        {/* خط فاصل ناعم ليعزل الـ Avatar والـ Logout بحسب رغبتك */}
        <div className="h-4 w-[1px] bg-[hsl(var(--color-border))] mx-1" />

        {/* 4. الـ Avatar الخاص بالمستخدم الحالي لديك */}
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