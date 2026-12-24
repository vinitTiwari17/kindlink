import { useCallback, useEffect, useState } from "react";
import { Clock, Flame, Loader2, Search, Sparkles } from "lucide-react";
import { api } from "../api";
import type { Post, User } from "../api";
import PostCard from "../components/PostCard";

type Feed = { posts: Post[]; page: number; totalPages: number };

export default function FeedPage({ user, onLogin }: { user: User | null; onLogin: () => void }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [content, setContent] = useState("");
  const [query, setQuery] = useState("");
  const [top, setTop] = useState(false);
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback((p: number) => {
    setLoading(true);
    api<Feed>(`/posts?page=${p}`)
      .then((d) => {
        setPosts((old) => (p === 1 ? d.posts : [...old, ...d.posts.filter((n) => !old.some((o) => o.id === n.id))]));
        setPage(d.page);
        setTotalPages(d.totalPages);
      })
      .catch((e: Error) => setToast(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => load(1), [load]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  async function share() {
    setBusy(true);
    try {
      const d = await api<{ post: Post }>("/posts", "POST", { content });
      setPosts((old) => [d.post, ...old]);
      setContent("");
      setToast("Your kindness is now shared!");
    } catch (e) {
      setToast((e as Error).message);
    }
    setBusy(false);
  }

  async function like(id: string) {
    if (!user) return onLogin();
    try {
      const d = await api<{ likedByMe: boolean; likeCount: number }>(`/posts/${id}/like`, "POST");
      setPosts((old) => old.map((p) => (p.id === id ? { ...p, ...d } : p)));
    } catch (e) {
      setToast((e as Error).message);
    }
  }

  async function remove(id: string) {
    try {
      await api(`/posts/${id}`, "DELETE");
      setPosts((old) => old.filter((p) => p.id !== id));
      setToast("Post deleted");
    } catch (e) {
      setToast((e as Error).message);
    }
  }

  const q = query.toLowerCase();
  const shown = posts.filter((p) => (p.content + " " + p.author.name).toLowerCase().includes(q));
  if (top) shown.sort((a, b) => b.likeCount - a.likeCount);
  const hearts = posts.reduce((sum, p) => sum + p.likeCount, 0);

  return (
    <div className="grid gap-8 py-6 md:grid-cols-[1fr_1.4fr]">
      <aside className="rise h-fit space-y-5 md:sticky md:top-24">
        <span className="chip"><Sparkles size={14} /> {user ? `Welcome, ${user.name}` : "A community for good deeds"}</span>
        <h1 className="text-5xl font-bold leading-tight">
          Small acts, <span className="bg-gradient-to-r from-rose-500 to-violet-500 bg-clip-text text-transparent">big smiles.</span>
        </h1>
        <p className="opacity-70">Share the good you did today and cheer for others.</p>
        <div className="grid grid-cols-2 gap-3">
          {[["Stories loaded", posts.length], ["Hearts given", hearts]].map(([label, value]) => (
            <div key={label} className="card p-4">
              <p className="serif text-3xl">{value}</p>
              <p className="text-xs opacity-60">{label}</p>
            </div>
          ))}
        </div>
        {!user && <button onClick={onLogin} className="btn">Share your story</button>}
      </aside>

      <section className="space-y-5">
        {user && (
          <div className="card p-5">
            <textarea className="field resize-none" rows={3} maxLength={500} aria-label="Your kind act"
              placeholder="What kind thing happened today?" value={content} onChange={(e) => setContent(e.target.value)} />
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs opacity-60">{content.length}/500</span>
              <button onClick={share} disabled={busy || !content.trim()} className="btn">{busy ? "Sharing" : "Share"}</button>
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => setTop(false)} className={`chip ${top ? "" : "on"}`}><Clock size={14} /> Latest</button>
          <button onClick={() => setTop(true)} className={`chip ${top ? "on" : ""}`}><Flame size={14} /> Top</button>
          <label className="field flex flex-1 items-center gap-2 !py-2">
            <Search size={16} />
            <input className="w-full bg-transparent outline-none" placeholder="Search stories" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        </div>
        {shown.map((p) => (
          <PostCard key={p.id} post={p} isMine={p.author.id === user?.id} onLike={() => like(p.id)} onDelete={() => remove(p.id)} />
        ))}
        {loading && (
          <div className="card flex flex-col items-center gap-2 p-8 text-center">
            <Loader2 className="animate-spin text-rose-500" />
            <p className="text-sm opacity-70">Loading stories. The free server may take a minute to wake up.</p>
          </div>
        )}
        {!loading && !shown.length && (
          <div className="card p-8 text-center">
            <p>No stories to show.</p>
            <button onClick={() => load(1)} className="btn mt-3">Reload</button>
          </div>
        )}
        {!loading && page < totalPages && <button onClick={() => load(page + 1)} className="btn w-full">Load more</button>}
      </section>

      {toast && <div role="status" className="card rise fixed bottom-5 left-1/2 z-20 -translate-x-1/2 px-5 py-3 font-bold">{toast}</div>}
    </div>
  );
}
