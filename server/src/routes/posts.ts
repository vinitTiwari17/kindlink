import { Router, Response } from "express";
import { Types, isValidObjectId } from "mongoose";
import { z } from "zod";
import { Post, categories } from "../models/Post";
import { readUserId, requireAuth } from "../middleware/auth";

const router = Router();

type Person = { _id: Types.ObjectId; name: string } | null;
type FeedPost = {
  _id: Types.ObjectId;
  content: string;
  category?: string;
  author: Person;
  likes: Types.ObjectId[];
  comments?: { _id: Types.ObjectId; text: string; author: Person; createdAt: Date }[];
  createdAt: Date;
};

const person = (p: Person) => ({ id: p?._id.toString() ?? "", name: p?.name ?? "Unknown" });

function format(post: FeedPost, userId?: string) {
  return {
    id: post._id.toString(),
    content: post.content,
    category: post.category ?? "Other",
    author: person(post.author),
    likeCount: post.likes.length,
    likedByMe: post.likes.some((id) => id.toString() === userId),
    comments: (post.comments ?? []).map((c) => ({ id: c._id.toString(), text: c.text, author: person(c.author) })),
    createdAt: post.createdAt,
  };
}

async function sendPost(res: Response, id: string, userId?: string) {
  const post = await Post.findById(id)
    .populate("author", "name")
    .populate("comments.author", "name")
    .lean<FeedPost>();
  if (!post) {
    res.status(404).json({ message: "Post not found" });
    return;
  }
  res.json({ post: format(post, userId) });
}

router.get("/", async (req, res) => {
  const page = Math.max(1, Math.floor(Number(req.query.page)) || 1);
  const userId = readUserId(req);
  const [posts, total] = await Promise.all([
    Post.find()
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * 10)
      .limit(10)
      .populate("author", "name")
      .populate("comments.author", "name")
      .lean<FeedPost[]>(),
    Post.countDocuments(),
  ]);
  res.json({ posts: posts.map((p) => format(p, userId)), page, totalPages: Math.max(1, Math.ceil(total / 10)) });
});

const postSchema = z.object({
  content: z.string().trim().min(1, "Write something kind").max(500),
  category: z.enum(categories).default("Other"),
});
const commentSchema = z.object({ text: z.string().trim().min(1, "Write a comment").max(300) });

router.post("/", requireAuth, async (req, res) => {
  const parsed = postSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.issues[0].message });
    return;
  }
  const post = await Post.create({ author: req.userId, ...parsed.data });
  await sendPost(res.status(201), post.id, req.userId);
});

router.param("id", (_req, res, next, id) => {
  if (!isValidObjectId(id)) {
    res.status(404).json({ message: "Post not found" });
    return;
  }
  next();
});

router.post("/:id/like", requireAuth, async (req, res) => {
  const id = String(req.params.id);
  const liked = await Post.exists({ _id: id, likes: req.userId });
  await Post.updateOne({ _id: id }, liked ? { $pull: { likes: req.userId } } : { $addToSet: { likes: req.userId } });
  await sendPost(res, id, req.userId);
});

router.post("/:id/comments", requireAuth, async (req, res) => {
  const parsed = commentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.issues[0].message });
    return;
  }
  const id = String(req.params.id);
  await Post.updateOne({ _id: id }, { $push: { comments: { author: req.userId, text: parsed.data.text } } });
  await sendPost(res, id, req.userId);
});

router.delete("/:id/comments/:commentId", requireAuth, async (req, res) => {
  const id = String(req.params.id);
  const commentId = String(req.params.commentId);
  if (isValidObjectId(commentId)) {
    await Post.updateOne({ _id: id }, { $pull: { comments: { _id: commentId, author: req.userId } } });
  }
  await sendPost(res, id, req.userId);
});

router.delete("/:id", requireAuth, async (req, res) => {
  const result = await Post.deleteOne({ _id: String(req.params.id), author: req.userId });
  if (!result.deletedCount) {
    res.status(404).json({ message: "Post not found or not yours" });
    return;
  }
  res.json({ message: "Deleted" });
});

export default router;
