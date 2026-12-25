import { useState } from "react";

const ideas = ["Let someone go first", "Offer your seat to someone", "Help carry shopping bags", "Keep water out for birds", "Thank a delivery worker", "Pick up litter near home"];

export default function IdeaCards() {
  const [joined, setJoined] = useState<string[]>(() => JSON.parse(localStorage.getItem("ideas") || "[]"));

  function toggle(idea: string) {
    const next = joined.includes(idea) ? joined.filter((i) => i !== idea) : [...joined, idea];
    setJoined(next);
    localStorage.setItem("ideas", JSON.stringify(next));
  }

  return (
    <section className="pb-10">
      <h2 className="text-center">Ideas for kind acts</h2>
      <p className="mb-5 text-center opacity-70">You have picked {joined.length} of {ideas.length}.</p>
      <div className="grid gap-4 md:grid-cols-3">
        {ideas.map((idea) => (
          <div key={idea} className="card flex flex-col items-center gap-4 p-6 text-center">
            <p className="text-lg font-extrabold">{idea}</p>
            <button onClick={() => toggle(idea)} aria-pressed={joined.includes(idea)} className={`chip mt-auto ${joined.includes(idea) ? "on" : ""}`}>
              {joined.includes(idea) ? "You're in!" : "Count me in"}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
