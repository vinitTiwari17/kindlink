const steps = [["Share", "Write about one kind thing you did or saw."], ["Cheer", "Like and comment to encourage others."], ["Repeat", "Let one good story start the next one."]];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 py-10">
      <h1 className="text-4xl font-bold">Why KindLink?</h1>
      <p className="text-lg opacity-80">Good deeds often go unnoticed. KindLink gives them a simple place to be seen.</p>
      <div className="grid gap-4 md:grid-cols-3">
        {steps.map(([title, text], i) => (
          <div key={title} className="card p-5">
            <p className="serif text-3xl text-rose-500">{i + 1}</p>
            <h2 className="mt-2 text-xl font-bold">{title}</h2>
            <p className="mt-1 text-sm opacity-75">{text}</p>
          </div>
        ))}
      </div>
      <div className="card p-5">
        <h2 className="text-xl font-bold">Community rules</h2>
        <p className="mt-2 opacity-80">Be honest, be respectful, and never share another person's private details.</p>
      </div>
    </div>
  );
}
