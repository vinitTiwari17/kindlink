import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import type { Post, User } from "../api";
import PostCard from "../components/PostCard";

type Feed = { posts: Post[]; page: number; totalPages: number };
const ideas = ["Today I helped ", "Someone was kind to me when ", "I donated "];

export default function FeedPage({ user, onLogin }: { user: User | null; onLogin: () => void }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback((p: number) => {
    api<Feed>(`/posts?page=${p}`)
      .then((d) => {
        setPosts((old) => (p === 1 ? d.posts : [...old, ...d.posts.filter((n) => !old.some((o) => o.id === n.id))]));
        setPage(d.page);
        setTotalPages(d.totalPages);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => load(1), [load]);

  const run = (action: () => Promise<void>) => {
    setError("");
    action().catch((e: Error) => setError(e.message));
  };

  const share = () => {
    setBusy(true);
    run(async () => {
      try {
        const d = await api<{ post: Post }>("/posts", "POST", { content });
        setPosts((old) => [d.post, ...old]);
        setContent("");
      } finally {
        setBusy(false);
      }
    });
  };

  const like = (id: string) => {
    if (!user) return onLogin();
    run(async () => {
      const d = await api<{ likedByMe: boolean; likeCount: number }>(`/posts/${id}/like`, "POST");
      setPosts((old) => old.map((p) => (p.id === id ? { ...p, ...d } : p)));
    });
  };

  const remove = (id: string) => {
    if (!window.confirm("Delete this post?")) return;
    run(async () => {
      await api(`/posts/${id}`, "DELETE");
      setPosts((old) => old.filter((p) => p.id !== id));
    });
  };

  return (
    <div className="grid gap-8 py-6 md:grid-cols-[1fr_1.4fr]">
      <aside className="rise h-fit md:sticky md:top-28">
        <h1 className="text-4xl font-bold leading-tight md:text-5xl">
          Small acts, <span className="bg-gradient-to-r from-rose-500 to-orange-400 bg-clip-text text-transparent">big smiles.</span>
        </h1>
        <p className="mt-4 text-gray-600">A community feed for the good things people do every day.</p>
        {!user && <button onClick={onLogin} className="btn mt-6">Share your story ✨</button>}
      </aside>

      <section className="space-y-5">
        {user && (
          <div className="card p-5">
            <textarea className="field resize-none" rows={3} maxLength={500} aria-label="Your kind act"
              placeholder="What kind thing happened today? 🌱" value={content} onChange={(e) => setContent(e.target.value)} />
            <div className="mt-3 flex flex-wrap gap-2">
              {ideas.map((i) => (
                <button key={i} onClick={() => setContent(i)} className="rounded-full bg-rose-50 px-3 py-1 text-xs text-rose-600">{i}…</button>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-gray-500">{content.length}/500</span>
              <button onClick={share} disabled={busy || !content.trim()} className="btn">Share</button>
            </div>
          </div>
        )}
        {error && <p className="text-center text-red-600">{error}</p>}
        {loading && [1, 2, 3].map((n) => <div key={n} className="card h-40 animate-pulse" />)}
        {posts.map((p) => (
          <PostCard key={p.id} post={p} isMine={p.author.id === user?.id} onLike={() => like(p.id)} onDelete={() => remove(p.id)} />
        ))}
        {page < totalPages && <button onClick={() => load(page + 1)} className="btn w-full">Load more</button>}
      </section>
    </div>
  );
}