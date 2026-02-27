import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Home, Trophy, BookOpen, Settings } from "lucide-react";

export default function Layout({ children, currentPageName }) {
  const isGamePage = currentPageName === "Play";

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1">{children}</main>

      {/* Bottom nav — hidden during active gameplay */}
      {!isGamePage && (
        <nav
          className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-slate-200 z-50 safe-area-bottom"
          role="navigation"
          aria-label="Main navigation"
        >
          <div className="max-w-lg mx-auto flex">
            {[
              { page: "Home", icon: Home, label: "Home" },
              { page: "Leaderboard", icon: Trophy, label: "Scores" },
              { page: "Documentation", icon: BookOpen, label: "Docs" },
              { page: "Admin", icon: Settings, label: "Admin" },
            ].map(({ page, icon: Icon, label }) => {
              const isActive = currentPageName === page;
              return (
                <Link
                  key={page}
                  to={createPageUrl(page)}
                  className={`flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-colors min-h-[56px] ${
                    isActive
                      ? "text-indigo-600"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                  aria-label={label}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <span className="text-xs font-medium">{label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}

      {/* Bottom spacer for nav */}
      {!isGamePage && <div className="h-16" aria-hidden="true" />}
    </div>
  );
}
