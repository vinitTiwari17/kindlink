import { useCallback, useEffect, useState } from "react";
import { Clock, Flame, Loader2, Search, Sparkles } from "lucide-react";
import { api } from "../api";
import type { Post, User } from "../api";
import PostCard from "../components/PostCard";

type Feed = { posts: Post[]; page: number; totalPages: number };
const categories = ["Helping", "Donation", "Animals", "Environment", "Other"];

export default function FeedPage({ user, onLogin }: { user: User | null; onLogin: () => void }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Helping");
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [top, setTop] = useState(false);
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const fail = (e: unknown) => setToast((e as Error).message);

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

  const replace = (post: Post) => setPosts((old) => old.map((p) => (p.id === post.id ? post : p)));

  async function update(path: string, method: string, body?: object) {
    if (!user) {
      onLogin();
      return false;
    }
    try {
      replace((await api<{ post: Post }>(path, method, body)).post);
      return true;
    } catch (e) {
      fail(e);
      return false;
    }
  }

  async function like(post: Post) {
    if (!user) return onLogin();
    replace({ ...post, likedByMe: !post.likedByMe, likeCount: post.likeCount + (post.likedByMe ? -1 : 1) });
    if (!(await update(`/posts/${post.id}/like`, "POST"))) replace(post);
  }

  async function share() {
    if (!content.trim() || busy) return;
    setBusy(true);
    try {
      const d = await api<{ post: Post }>("/posts", "POST", { content, category });
      setPosts((old) => [d.post, ...old]);
      setContent("");
      setToast("Your kindness is now shared!");
    } catch (e) {
      fail(e);
    }
    setBusy(false);
  }

  async function remove(id: string) {
    try {
      await api(`/posts/${id}`, "DELETE");
      setPosts((old) => old.filter((p) => p.id !== id));
      setToast("Post deleted");
    } catch (e) {
      fail(e);
    }
  }

  const q = query.toLowerCase();
  const shown = posts.filter(
    (p) => (filter === "All" || p.category === filter) && (p.content + " " + p.author.name).toLowerCase().includes(q)
  );
  if (top) shown.sort((a, b) => b.likeCount - a.likeCount);

  return (
    <div className="grid gap-8 py-6 md:grid-cols-[1fr_1.4fr]">
      <aside className="rise h-fit space-y-5 md:sticky md:top-24">
        <span className="chip"><Sparkles size={14} /> {user ? `Welcome, ${user.name}` : "A community for good deeds"}</span>
        <h1 className="text-5xl font-bold leading-tight">
          Small acts, <span className="bg-gradient-to-r from-rose-500 to-violet-500 bg-clip-text text-transparent">big smiles.</span>
        </h1>
        <p className="opacity-70">Share the good you did today and cheer for others.</p>
        <div className="flex flex-wrap gap-2">
          {["All", ...categories].map((c) => (
            <button key={c} onClick={() => setFilter(c)} className={`chip ${filter === c ? "on" : ""}`}>{c}</button>
          ))}
        </div>
        {!user && <button onClick={onLogin} className="btn">Share your story</button>}
      </aside>

      <section className="space-y-5">
        {user && (
          <div className="card p-5">
            <textarea className="field resize-none" rows={3} maxLength={500} aria-label="Your kind act"
              placeholder="What kind thing happened today?" value={content} onChange={(e) => setContent(e.target.value)}
              onKeyDown={(e) => e.ctrlKey && e.key === "Enter" && share()} />
            <div className="mt-3 flex flex-wrap gap-2">
              {categories.map((c) => (
                <button key={c} onClick={() => setCategory(c)} className={`chip ${category === c ? "on" : ""}`}>{c}</button>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs opacity-60">{content.length}/500 (Ctrl + Enter to post)</span>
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
          <PostCard key={p.id} post={p} userId={user?.id} onLike={() => like(p)} onDelete={() => remove(p.id)}
            onComment={(text) => update(`/posts/${p.id}/comments`, "POST", { text })}
            onDeleteComment={(cid) => update(`/posts/${p.id}/comments/${cid}`, "DELETE")} />
        ))}
        {loading && (
          <div className="card flex flex-col items-center gap-2 p-8 text-center">
            <Loader2 className="animate-spin text-rose-500" />
            <p className="text-sm opacity-70">Loading stories. The free server may take a minute to wake up.</p>
          </div>
        )}
        {!loading && !shown.length && <p className="card p-8 text-center">No stories to show.</p>}
        {!loading && page < totalPages && <button onClick={() => load(page + 1)} className="btn w-full">Load more</button>}
      </section>

      {toast && <div role="status" className="card rise fixed bottom-5 left-1/2 z-20 -translate-x-1/2 px-5 py-3 font-bold">{toast}</div>}
    </div>
  );
}
