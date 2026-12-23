import { Router } from "express";
import { Types, isValidObjectId } from "mongoose";
import { z } from "zod";
import { Post } from "../models/Post";
import { readUserId, requireAuth } from "../middleware/auth";

const router = Router();

type FeedPost = {
  _id: Types.ObjectId;
  content: string;
  author: { _id: Types.ObjectId; name: string } | null;
  likes: Types.ObjectId[];
  createdAt: Date;
};

function format(post: FeedPost, userId?: string) {
  return {
    id: post._id.toString(),
    content: post.content,
    author: {
      id: post.author?._id.toString() ?? "",
      name: post.author?.name ?? "Unknown",
    },
    likeCount: post.likes.length,
    likedByMe: post.likes.some((id) => id.toString() === userId),
    createdAt: post.createdAt,
  };
}

router.get("/", async (req, res) => {
  const page = Math.max(1, Math.floor(Number(req.query.page)) || 1);
  const limit = 10;
  const userId = readUserId(req);
  const [posts, total] = await Promise.all([
    Post.find()
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("author", "name")
      .lean<FeedPost[]>(),
    Post.countDocuments(),
  ]);
  res.json({
    posts: posts.map((p) => format(p, userId)),
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

const postSchema = z.object({
  content: z.string().trim().min(1, "Write something kind").max(500, "Maximum 500 characters"),
});

router.post("/", requireAuth, async (req, res) => {
  const parsed = postSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.issues[0].message });
    return;
  }
  const post = await Post.create({ author: req.userId, content: parsed.data.content });
  await post.populate("author", "name");
  res.status(201).json({ post: format(post.toObject() as unknown as FeedPost, req.userId) });
});

router.post("/:id/like", requireAuth, async (req, res) => {
  const id = String(req.params.id);
  const post = isValidObjectId(id) ? await Post.findById(id) : null;
  if (!post) {
    res.status(404).json({ message: "Post not found" });
    return;
  }
  const liked = post.likes.some((u) => u.toString() === req.userId);
  const updated = await Post.findByIdAndUpdate(
    id,
    liked ? { $pull: { likes: req.userId } } : { $addToSet: { likes: req.userId } },
    { new: true }
  );
  res.json({ likedByMe: !liked, likeCount: updated?.likes.length ?? 0 });
});

router.delete("/:id", requireAuth, async (req, res) => {
  const id = String(req.params.id);
  const result = isValidObjectId(id)
    ? await Post.deleteOne({ _id: id, author: req.userId })
    : null;
  if (!result?.deletedCount) {
    res.status(404).json({ message: "Post not found or not yours" });
    return;
  }
  res.json({ message: "Deleted" });
});

export default router;