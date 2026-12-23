import { useEffect, useState } from "react";
import { api } from "./api";
import type { User } from "./api";
import AuthPage from "./pages/AuthPage";
import FeedPage from "./pages/FeedPage";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    api<{ user: User }>("/auth/me")
      .then((d) => setUser(d.user))
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  async function logout() {
    await api("/auth/logout", "POST");
    setUser(null);
  }

  return (
    <>
      <div className="blob -left-32 -top-32 bg-rose-300" />
      <div className="blob -right-32 top-1/3 bg-violet-300" />
      <div className="blob -bottom-40 left-1/4 bg-amber-200" />
      <header className="sticky top-0 z-10 border-b border-white bg-white/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between p-4">
          <button onClick={() => setShowAuth(false)} className="serif text-2xl font-bold">
            💗 Kind<span className="text-rose-500">Link</span>
          </button>
          {user ? (
            <div className="flex items-center gap-4 text-sm">
              <span>Hi, <b>{user.name}</b></span>
              <button onClick={logout} className="font-bold text-rose-500">Logout</button>
            </div>
          ) : (
            <button onClick={() => setShowAuth(true)} className="btn text-sm">Join us</button>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-5xl p-4">
        {!ready ? (
          <p className="p-10 text-center">Loading...</p>
        ) : showAuth && !user ? (
          <AuthPage onDone={(u) => { setUser(u); setShowAuth(false); }} />
        ) : (
          <FeedPage key={user?.id ?? "guest"} user={user} onLogin={() => setShowAuth(true)} />
        )}
      </main>
    </>
  );
}