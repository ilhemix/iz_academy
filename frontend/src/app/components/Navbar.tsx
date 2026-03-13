import { Link, useNavigate } from "react-router";
import { GraduationCap, Menu, X } from "lucide-react";
import { useMemo, useState } from "react";
import { clearSession, getDashboardPath, getUser } from "../lib/auth";
import { apiRequest } from "../lib/api";

export function Navbar() {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const user = useMemo(() => getUser(), []);

  const handleLogout = async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST", token: localStorage.getItem("authToken") });
    } catch {
      // ignore logout API failures
    } finally {
      clearSession();
      navigate("/login");
    }
  };

  return (
    <nav className="bg-white border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2">
            <GraduationCap className="w-8 h-8 text-primary" />
            <span className="font-semibold text-xl">Iz Academy</span>
          </Link>

          <div className="hidden md:flex items-center gap-6 flex-1 justify-center">
            <Link to="/" className="text-foreground hover:text-primary transition">
              Accueil
            </Link>
            <Link to="/courses" className="text-foreground hover:text-primary transition">
              Cours
            </Link>
            <Link to="/faq" className="text-foreground hover:text-primary transition">
              FAQ
            </Link>
            <Link to="/contact" className="text-foreground hover:text-primary transition">
              Contact
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                <Link
                  to={getDashboardPath(user.role)}
                  className="px-4 py-2 text-primary hover:bg-accent rounded-lg transition"
                >
                  Mon espace
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition"
                >
                  Deconnexion
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="px-4 py-2 text-primary hover:bg-accent rounded-lg transition">
                  Connexion
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition"
                >
                  S'inscrire
                </Link>
              </>
            )}
          </div>

          <button className="md:hidden p-2" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {isMenuOpen && (
          <div className="md:hidden py-4 space-y-3">
            <Link to="/" className="block py-2 text-foreground hover:text-primary transition" onClick={() => setIsMenuOpen(false)}>
              Accueil
            </Link>
            <Link
              to="/courses"
              className="block py-2 text-foreground hover:text-primary transition"
              onClick={() => setIsMenuOpen(false)}
            >
              Cours
            </Link>
            <Link to="/faq" className="block py-2 text-foreground hover:text-primary transition" onClick={() => setIsMenuOpen(false)}>
              FAQ
            </Link>
            <Link
              to="/contact"
              className="block py-2 text-foreground hover:text-primary transition"
              onClick={() => setIsMenuOpen(false)}
            >
              Contact
            </Link>
            {user ? (
              <>
                <Link
                  to={getDashboardPath(user.role)}
                  className="block py-2 text-primary"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Mon espace
                </Link>
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    handleLogout();
                  }}
                  className="block w-full text-left py-2 px-4 bg-primary text-primary-foreground rounded-lg"
                >
                  Deconnexion
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="block py-2 text-primary" onClick={() => setIsMenuOpen(false)}>
                  Connexion
                </Link>
                <Link
                  to="/register"
                  className="block py-2 px-4 bg-primary text-primary-foreground rounded-lg text-center"
                  onClick={() => setIsMenuOpen(false)}
                >
                  S'inscrire
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

