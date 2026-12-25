import { useEffect, useState } from "react";
import { api } from "../api";
import type { Post, User } from "../api";

export default function ProfilePage({ user }: { user: User }) {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const mine: Post[] = [];
      let total = 1;
      for (let page = 1; page <= total && page <= 10; page++) {
        const d = await api<{ posts: Post[]; totalPages: number }>(`/posts?page=${page}`);
        total = d.totalPages;
        mine.push(...d.posts.filter((p) => p.author.id === user.id));
      }
      setPosts(mine);
    }
    load().catch((e: Error) => setError(e.message));
  }, [user.id]);

  const stats = [
    ["Stories", posts?.length],
    ["Hearts received", posts?.reduce((n, p) => n + p.likeCount, 0)],
    ["Comments received", posts?.reduce((n, p) => n + p.comments.length, 0)],
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6 py-10">
      <div>
        <h1 className="text-4xl font-bold">{user.name}</h1>
        <p className="opacity-60">{user.email}</p>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {stats.map(([label, value]) => (
          <div key={label} className="card p-4">
            <p className="serif text-3xl">{value ?? "-"}</p>
            <p className="text-xs opacity-60">{label}</p>
          </div>
        ))}
      </div>
      <h2 className="text-2xl font-bold">Your recent stories</h2>
      {error && <p className="text-red-600">{error}</p>}
      {!posts && !error && <p>Loading...</p>}
      {posts?.length === 0 && <p>No stories yet. Share your first one on the Home page.</p>}
      {posts?.map((p) => (
        <div key={p.id} className="card p-5">
          <p className="break-words">{p.content}</p>
          <p className="mt-2 text-xs opacity-60">{p.category} | {p.likeCount} likes | {p.comments.length} comments</p>
        </div>
      ))}
    </div>
  );
}
