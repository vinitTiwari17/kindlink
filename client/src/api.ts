export type User = { id: string; name: string; email: string };
export type Comment = { id: string; text: string; author: { id: string; name: string } };
export type Post = {
  id: string;
  content: string;
  category: string;
  author: { id: string; name: string };
  likeCount: number;
  likedByMe: boolean;
  comments: Comment[];
  createdAt: string;
};

export async function api<T>(path: string, method = "GET", body?: object): Promise<T> {
  const res = await fetch("/api" + path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Cannot reach the server");
  return data as T;
}
