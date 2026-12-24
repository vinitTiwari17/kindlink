import { useState } from "react";
import { Heart, Trash2 } from "lucide-react";
import type { Post } from "../api";

type Props = { post: Post; isMine: boolean; onLike: () => void; onDelete: () => void };
const colors = ["from-rose-500 to-orange-400", "from-violet-500 to-fuchsia-400", "from-sky-500 to-emerald-400", "from-amber-500 to-pink-500"];

function timeAgo(date: string) {
  const mins = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  if (mins < 1440) return `${Math.floor(mins / 60)} h ago`;
  return `${Math.floor(mins / 1440)} d ago`;
}

export default function PostCard({ post, isMine, onLike, onDelete }: Props) {
  const [confirm, setConfirm] = useState(false);
  const color = colors[post.author.name.charCodeAt(0) % colors.length];
  return (
    <article className="card rise p-6 transition hover:-translate-y-1">
      <div className="flex items-center gap-3">
        <div className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br font-bold text-white ${color}`}>
          {post.author.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="font-bold">{post.author.name} {isMine && <span className="chip !py-0 text-xs">You</span>}</p>
          <p className="text-xs opacity-60">{timeAgo(post.createdAt)}</p>
        </div>
      </div>
      <p className="mt-4 whitespace-pre-wrap break-words text-lg leading-relaxed">{post.content}</p>
      <div className="mt-5 flex items-center justify-between">
        <button onClick={onLike} aria-pressed={post.likedByMe} aria-label="Like" className="chip font-bold active:scale-90">
          <Heart size={18} className={post.likedByMe ? "fill-rose-500 text-rose-500" : ""} /> {post.likeCount}
        </button>
        {isMine && (
          <button onClick={() => (confirm ? onDelete() : setConfirm(true))} onBlur={() => setConfirm(false)} className={`chip ${confirm ? "on" : ""}`}>
            <Trash2 size={16} /> {confirm ? "Tap again to delete" : "Delete"}
          </button>
        )}
      </div>
    </article>
  );
}
