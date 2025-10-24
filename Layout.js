import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Home, Plus, Trophy, User, Lightbulb, Menu, X, Calculator, Flame, MessageCircle, Target, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const navItems = [
    { name: "Dashboard", icon: Home, path: createPageUrl("Dashboard") },
    { name: "Registrar", icon: Plus, path: createPageUrl("RegistrarActividad") },
    { name: "Rachas", icon: Flame, path: createPageUrl("Rachas"), badge: "🔥" },
    { name: "Confesiones", icon: MessageCircle, path: createPageUrl("Confesiones") },
    { name: "Apuestas", icon: Target, path: createPageUrl("Apuestas") },
    { name: "Misiones", icon: Zap, path: createPageUrl("Misiones"), badge: "⚡" },
    { name: "Ranking", icon: Trophy, path: createPageUrl("Clasificacion") },
    { name: "Calculadora", icon: Calculator, path: createPageUrl("CalculadoraCarbono") },
    { name: "Consejos", icon: Lightbulb, path: createPageUrl("Consejos") },
    { name: "Perfil", icon: User, path: createPageUrl("MiPerfil") },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <style>{`
        :root {
          --primary: 142 71% 45%;
          --primary-foreground: 0 0% 100%;
          --secondary: 173 58% 39%;
          --accent: 142 76% 36%;
        }
      `}</style>

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-emerald-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to={createPageUrl("Dashboard")} className="flex items-center gap-3 group">
              <img 
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f70c770f1678c23edf8577/495713061_Boceto3.png" 
                alt="EcoTrack Logo" 
                className="h-10 w-auto transform group-hover:scale-110 transition-transform duration-300"
              />
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  EcoTrack
                </h1>
                <p className="text-xs text-gray-500 -mt-1">Tu huella, tu impacto</p>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {navItems.slice(0, 6).map((item) => (
                <Link key={item.name} to={item.path}>
                  <Button
                    variant={isActive(item.path) ? "default" : "ghost"}
                    size="sm"
                    className={`gap-2 transition-all duration-300 relative ${
                      isActive(item.path)
                        ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-200"
                        : "hover:bg-emerald-50"
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    <span className="text-xs">{item.name}</span>
                    {item.badge && (
                      <span className="absolute -top-1 -right-1 text-xs">{item.badge}</span>
                    )}
                  </Button>
                </Link>
              ))}
            </nav>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-emerald-100 bg-white/95 backdrop-blur-lg max-h-[80vh] overflow-y-auto">
            <nav className="px-4 py-3 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button
                    variant={isActive(item.path) ? "default" : "ghost"}
                    className={`w-full justify-start gap-3 ${
                      isActive(item.path)
                        ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white"
                        : "hover:bg-emerald-50"
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.name}
                    {item.badge && <span className="ml-auto">{item.badge}</span>}
                  </Button>
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg border-t border-emerald-100 pb-safe z-40">
        <nav className="grid grid-cols-5 items-center h-16">
          {[navItems[0], navItems[1], navItems[2], navItems[3], navItems[9]].map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className="flex flex-col items-center justify-center h-full relative"
            >
              <item.icon
                className={`w-5 h-5 mb-1 transition-colors ${
                  isActive(item.path) ? "text-emerald-600" : "text-gray-400"
                }`}
              />
              {item.badge && (
                <span className="absolute top-1 right-3 text-xs">{item.badge}</span>
              )}
              <span
                className={`text-xs transition-colors truncate max-w-full px-1 ${
                  isActive(item.path) ? "text-emerald-600 font-medium" : "text-gray-500"
                }`}
              >
                {item.name}
              </span>
            </Link>
          ))}
        </nav>
      </div>

      {/* Bottom Padding for Mobile Nav */}
      <div className="lg:hidden h-16"></div>
    </div>
  );
}