import { useState } from "react";
import { Flower2, HandHeart, Heart, PawPrint, Sun, Users } from "lucide-react";
import type { User } from "../api";
import FeedPage from "./FeedPage"; import IdeaCards from "../components/IdeaCards";

const tiles = [
  { Icon: HandHeart, title: "Kindness at Home", text: "Help with one chore without being asked.", color: "#e8483f" },
  { Icon: Users, title: "Kindness at School", text: "Share your notes with someone who needs them.", color: "#0f9d9a" },
  { Icon: Sun, title: "Kindness at Work", text: "Thank a teammate for something small.", color: "#e59a00" },
];

export default function HomePage({ user, onLogin }: { user: User | null; onLogin: () => void }) {
  const [ripples, setRipples] = useState(0);
  const toStories = () => document.getElementById("stories")?.scrollIntoView({ behavior: "smooth" });

  return (
    <>
      <section className="hero">
        <Flower2 className="doodle left-[4%] top-8 text-[#e8483f]" size={54} />
        <PawPrint className="doodle right-[6%] top-16 text-[#0f9d9a]" size={48} />
        <Sun className="doodle bottom-6 left-[12%] text-[#e59a00]" size={50} />
        <h1>Make kindness the <span>everyday thing.</span></h1>
        <p>Read real stories, share your own and pass it on.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={user ? toStories : onLogin} className="btn">Share your story</button>
          <button onClick={toStories} className="chip">Read stories</button>
        </div>
      </section>

      <section className="grid gap-5 py-10 md:grid-cols-3">
        {tiles.map(({ Icon, title, text, color }) => (
          <div key={title} className="tile">
            <span style={{ background: color }}><Icon size={34} /></span>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
        ))}
      </section>

      <IdeaCards /><section className="ripple">
        <h2>Start a ripple</h2>
        <p>Tap the heart, then do one kind thing today.</p>
        <button onClick={() => setRipples(ripples + 1)} aria-label="Start a ripple">
          {ripples > 0 && <i key={ripples} />}
          <Heart size={58} fill="currentColor" />
        </button>
        <b>{ripples} {ripples === 1 ? "ripple" : "ripples"} started by you today</b>
      </section>

      <section id="stories" className="feed">
        <h2>Kindness stories</h2>
        <FeedPage key={user?.id ?? "guest"} user={user} onLogin={onLogin} />
      </section>
    </>
  );
}

