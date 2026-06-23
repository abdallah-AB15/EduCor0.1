import { Link, useLocation } from "wouter";
import { BookOpen, MessageSquare, LayoutDashboard, Library, Calculator, Target, Timer } from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "الرئيسية", icon: LayoutDashboard },
    { href: "/chat", label: "المحادثات", icon: MessageSquare },
    { href: "/studyplans", label: "خطط الدراسة", icon: BookOpen },
    { href: "/subjects", label: "المواد الدراسية", icon: Library },
    { href: "/grades", label: "حساب المعدلات", icon: Calculator },
    { href: "/goals", label: "الأهداف", icon: Target },
  ];

  return (
    <div className="flex min-h-[100dvh] w-full bg-background" dir="rtl">
      <aside className="hidden md:flex w-64 flex-col bg-sidebar border-l border-sidebar-border h-[100dvh] sticky top-0">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground font-bold text-sm">
            E
          </div>
          <div className="flex flex-col">
            <span className="text-sidebar-foreground font-bold text-lg leading-none">EduCore DZ</span>
            <span className="text-sidebar-foreground/70 text-xs mt-1">تعلم بذكاء، تفوق بثقة</span>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href}>
                <div className={cn(
                  "flex items-center gap-3 px-3 py-3 rounded-md transition-colors cursor-pointer",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                )}>
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 mx-4 mb-4 rounded-lg bg-primary/10 text-center">
          <p className="text-xs text-primary font-medium">EduCore DZ v2.0</p>
          <p className="text-[10px] text-muted-foreground mt-1">المنهاج الجزائري · البكالوريا</p>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 max-w-full">
        <header className="md:hidden flex items-center justify-between p-4 border-b bg-card">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
              E
            </div>
            <span className="font-bold text-primary text-lg">EduCore DZ</span>
          </div>
        </header>

        <div className="flex-1 p-4 md:p-8 overflow-auto">
          <div className="max-w-6xl mx-auto h-full">
            {children}
          </div>
        </div>
        
        <nav className="md:hidden sticky bottom-0 bg-card border-t flex justify-around p-2 pb-safe">
          {navItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href}>
                <div className={cn(
                  "flex flex-col items-center gap-1 p-2 rounded-lg cursor-pointer",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}>
                  <Icon className="w-5 h-5" />
                  <span className="text-[9px]">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </main>
    </div>
  );
}
