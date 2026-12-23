import "dotenv/config";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { User } from "./models/User";
import { Post } from "./models/Post";

const samples = [
  ["Aarav", "Shared my umbrella with a stranger at the bus stop today. ☔"],
  ["Priya", "Helped my neighbour carry her groceries up three floors. 🛍️"],
  ["Rahul", "Donated my old textbooks to a student who needed them. 📚"],
  ["Sneha", "Kept a bowl of water outside for birds and street dogs. 🐦"],
  ["Imran", "Taught my grandfather how to make a video call. 📱"],
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI!);
  for (const [name, content] of samples) {
    const email = `${name.toLowerCase()}@sample.kindlink`;
    let user = await User.findOne({ email });
    if (!user) {
      const passwordHash = await bcrypt.hash(randomBytes(24).toString("hex"), 10);
      user = await User.create({ name, email, passwordHash });
    }
    if (!(await Post.exists({ author: user._id }))) {
      await Post.create({ author: user._id, content });
    }
  }
  console.log("Sample posts added");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});