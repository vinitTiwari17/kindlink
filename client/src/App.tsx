import { useEffect, useState } from "react";
import { Heart, LogOut, Moon, Sun } from "lucide-react";
import { api } from "./api";
import type { User } from "./api";
import AuthPage from "./pages/AuthPage";
import FeedPage from "./pages/FeedPage";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");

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
  }

  return (
    <>
      <div className="blob -left-32 -top-32 bg-rose-400" />
      <div className="blob -right-32 top-1/3 bg-violet-500" />
      <header className="sticky top-0 z-10 border-b border-[var(--line)] bg-[var(--card)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between p-4">
          <button onClick={() => setShowAuth(false)} className="serif flex items-center gap-2 text-2xl font-bold">
            <Heart className="fill-rose-500 text-rose-500" /> KindLink
          </button>
          <div className="flex items-center gap-2">
            <button onClick={() => setDark(!dark)} className="chip" aria-label="Change theme">
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            {user ? (
              <button onClick={logout} className="chip"><LogOut size={16} /> Logout</button>
            ) : (
              <button onClick={() => setShowAuth(true)} className="btn text-sm">Join us</button>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl p-4">
        {showAuth && !user ? (
          <AuthPage onDone={(u) => { setUser(u); setShowAuth(false); }} />
        ) : (
          <FeedPage key={user?.id ?? "guest"} user={user} onLogin={() => setShowAuth(true)} />
        )}
      </main>
    </>
  );
}
