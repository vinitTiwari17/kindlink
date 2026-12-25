import { useState } from "react";
import { Heart, MessageCircle, Send, Trash2, X } from "lucide-react";
import type { Post } from "../api";

type Props = {
  post: Post;
  userId?: string;
  onLike: () => void;
  onDelete: () => void;
  onComment: (text: string) => Promise<boolean>;
  onDeleteComment: (commentId: string) => void;
};

export default function PostCard({ post, userId, onLike, onDelete, onComment, onDeleteComment }: Props) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  async function send() {
    if (!text.trim() || busy) return;
    setBusy(true);
    if (await onComment(text)) setText("");
    setBusy(false);
  }

  return (
    <article className="card rise p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-violet-500 font-bold text-white">
          {post.author.name.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1">
          <p className="font-bold">{post.author.name}</p>
          <p className="text-xs opacity-60">{new Date(post.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
        </div>
        <span className="chip text-xs">{post.category}</span>
      </div>
      <p className="mt-4 whitespace-pre-wrap break-words text-lg">{post.content}</p>
      <div className="mt-5 flex gap-2">
        <button onClick={onLike} aria-label="Like" aria-pressed={post.likedByMe} className="chip font-bold active:scale-90">
          <Heart size={18} className={post.likedByMe ? "fill-rose-500 text-rose-500" : ""} /> {post.likeCount}
        </button>
        <button onClick={() => setOpen(!open)} aria-label="Comments" aria-expanded={open} className="chip font-bold">
          <MessageCircle size={18} /> {post.comments.length}
        </button>
        {post.author.id === userId && (
          <button onClick={() => (confirm ? onDelete() : setConfirm(true))} onBlur={() => setConfirm(false)} className={`chip ml-auto ${confirm ? "on" : ""}`}>
            <Trash2 size={16} /> {confirm ? "Tap again" : "Delete"}
          </button>
        )}
      </div>
      {open && (
        <div className="mt-4 space-y-2">
          {post.comments.map((c) => (
            <div key={c.id} className="flex items-start gap-2 rounded-2xl bg-[var(--soft)] px-4 py-2 text-sm">
              <p className="flex-1 break-words"><b>{c.author.name}</b> {c.text}</p>
              {c.author.id === userId && (
                <button onClick={() => onDeleteComment(c.id)} aria-label="Delete comment"><X size={14} /></button>
              )}
            </div>
          ))}
          <div className="flex gap-2">
            <input className="field !py-2" maxLength={300} placeholder="Say something nice" aria-label="Comment" value={text}
              onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} />
            <button onClick={send} disabled={busy} aria-label="Send" className="btn"><Send size={16} /></button>
          </div>
        </div>
      )}
    </article>
  );
}
