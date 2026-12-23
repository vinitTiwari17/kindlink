import type { Post } from "../api";

type Props = { post: Post; isMine: boolean; onLike: () => void; onDelete: () => void };

export default function PostCard({ post, isMine, onLike, onDelete }: Props) {
  return (
    <article className="card rise p-6 transition hover:-translate-y-1">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 via-rose-400 to-amber-300 font-bold text-white ring-4 ring-white">
          {post.author.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="font-bold">{post.author.name}</p>
          <p className="text-xs text-gray-500">
            {new Date(post.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
          </p>
        </div>
      </div>
      <p className="mt-4 whitespace-pre-wrap break-words text-lg leading-relaxed">{post.content}</p>
      <div className="mt-5 flex items-center justify-between text-sm">
        <button onClick={onLike} aria-label="Like" aria-pressed={post.likedByMe}
          className={`rounded-full px-4 py-2 font-bold transition active:scale-90 ${post.likedByMe ? "bg-rose-100 text-rose-600" : "bg-white text-gray-500"}`}>
          <span key={String(post.likedByMe)} className="pop">{post.likedByMe ? "❤️" : "🤍"}</span> {post.likeCount}
        </button>
        {isMine && <button onClick={onDelete} className="text-gray-500 hover:text-red-600">Delete</button>}
      </div>
    </article>
  );
}