import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { School, UserCircle, LogOut } from "lucide-react";
import { useAuth, useLogout } from "@/hooks/use-auth";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { data: user } = useAuth();
  const logout = useLogout();

  return (
    <div className="min-h-screen flex flex-col bg-background/50 relative">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 -z-10 w-full h-[500px] bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background pointer-events-none" />
      <div className="absolute bottom-0 left-0 -z-10 w-full h-[500px] bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-primary/5 via-background to-background pointer-events-none" />

      {/* Premium Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-white/20 glass-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo area */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center premium-shadow">
                <School className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">ثانوية بوراس عبد الرحمان</h1>
                <p className="text-sm text-primary font-medium">بوابة الطالب والأستاذ</p>
              </div>
            </div>

            {/* Navigation */}
            <nav className="flex items-center gap-2 sm:gap-6">
              <Link 
                href="/" 
                className={`text-base font-semibold px-4 py-2 rounded-xl transition-all duration-200 ${
                  location === "/" 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:bg-black/5 hover:text-foreground"
                }`}
              >
                الرئيسية
              </Link>
              
              {user?.authenticated ? (
                <div className="flex items-center gap-4">
                  <Link 
                    href="/admin" 
                    className={`text-base font-semibold px-4 py-2 rounded-xl transition-all duration-200 ${
                      location === "/admin" 
                        ? "bg-primary/10 text-primary" 
                        : "text-muted-foreground hover:bg-black/5 hover:text-foreground"
                    }`}
                  >
                    لوحة التحكم
                  </Link>
                  <button 
                    onClick={() => logout.mutate()}
                    disabled={logout.isPending}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-destructive hover:bg-destructive/10 rounded-xl transition-all duration-200"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline">خروج</span>
                  </button>
                </div>
              ) : (
                <Link 
                  href="/admin" 
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-l from-primary to-primary/90 text-white font-bold rounded-xl premium-shadow hover:shadow-xl hover:shadow-primary/25 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300"
                >
                  <UserCircle className="w-5 h-5" />
                  <span className="hidden sm:inline">دخول الأساتذة</span>
                </Link>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative z-0">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-border/50 py-8 mt-auto z-10 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-muted-foreground">
          <p className="font-medium">© {new Date().getFullYear()} ثانوية بوراس عبد الرحمان. جميع الحقوق محفوظة.</p>
        </div>
      </footer>
    </div>
  );
}
