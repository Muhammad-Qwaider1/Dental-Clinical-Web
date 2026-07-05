import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export function ThemeToggle() {
  // 1. قراءة الثيم الابتدائي من المتصفح أو اعتماد الـ dark مود كافتراضي بناءً على مشروعك الحالي
  const [isDark, setIsDark] = useState(() => {
    const savedTheme = localStorage.getItem("theme");
    return savedTheme ? savedTheme === "dark" : true; // true يعني الدارك هو الافتراضي
  });

  // 2. تطبيق التغيير على وسم الـ <html> الرئيسي وحفظ الخيار
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDark]);

  return (
    <button
      onClick={() => setIsDark(!isDark)}
      className="flex items-center justify-center rounded-lg p-2 text-muted-foreground hover:bg-[hsl(var(--color-muted-bg)/0.2)] hover:text-foreground transition-all duration-200"
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
    >
      {isDark ? (
        <Sun size={18} className="text-[#6BA3BE] animate-pulse-dot" />
      ) : (
        <Moon size={18} className="text-[#0C969C]" />
      )}
    </button>
  );
}