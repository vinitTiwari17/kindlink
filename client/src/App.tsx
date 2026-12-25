import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { api } from "./api";
import type { User } from "./api";
import AuthPage from "./pages/AuthPage";
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import ProfilePage from "./pages/ProfilePage";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [page, setPage] = useState(location.hash || "#home");
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");

  useEffect(() => {
    const change = () => { setPage(location.hash || "#home"); setShowAuth(false); };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);
  useEffect(() => {
    api<{ user: User }>("/auth/me").then((d) => setUser(d.user)).catch(() => {});
  }, []);

  async function logout() {
    await api("/auth/logout", "POST");
    setUser(null);
    location.hash = "home";
  }

  const links = [["#home", "Home"], ["#about", "About"], ...(user ? [["#profile", "Profile"]] : [])];

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--card)]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 p-4">
          <a href="#home" className="mr-auto flex items-center gap-2 text-2xl font-extrabold">
            <img src="/favicon.svg" alt="" className="h-8 w-8" /> KindLink
          </a>
          <nav className="flex gap-2">
            {links.map(([href, label]) => (
              <a key={href} href={href} className={`chip ${page === href ? "on" : ""}`}>{label}</a>
            ))}
          </nav>
          <button onClick={() => setDark(!dark)} className="chip" aria-label="Change theme">
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {user ? <button onClick={logout} className="chip">Logout</button> : <button onClick={() => setShowAuth(true)} className="btn">Join us</button>}
        </div>
      </header>
      <main className="mx-auto max-w-5xl p-4">
        {showAuth && !user ? (
          <AuthPage onDone={(u) => { setUser(u); setShowAuth(false); }} />
        ) : page === "#about" ? (
          <AboutPage />
        ) : page === "#profile" && user ? (
          <ProfilePage user={user} />
        ) : (
          <HomePage user={user} onLogin={() => { setShowAuth(true); window.scrollTo(0, 0); }} />
        )}
      </main>
      <footer className="bg-[#14324a] p-8 text-center text-white">
        <p>&copy; 2026 Vinit Tiwari</p>
        <div className="mt-3 flex flex-wrap justify-center gap-5 text-sm underline">
          <a href="https://github.com/vinitTiwari17" target="_blank" rel="noreferrer">GitHub</a>
          <a href="https://www.linkedin.com/in/vinittiwari1" target="_blank" rel="noreferrer">LinkedIn</a>
          <a href="https://github.com/vinitTiwari17/kindlink" target="_blank" rel="noreferrer">Source code</a>
        </div>
      </footer>
    </>
  );
}


