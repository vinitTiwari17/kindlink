import { useState } from "react";
import type { FormEvent } from "react";
import { api } from "../api";
import type { User } from "../api";

export default function AuthPage({ onDone }: { onDone: (user: User) => void }) {
  const [isSignup, setIsSignup] = useState(true);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const d = await api<{ user: User }>(isSignup ? "/auth/register" : "/auth/login", "POST", form);
      onDone(d.user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const fields = [
    { key: "name", type: "text", label: "Your name" },
    { key: "email", type: "email", label: "Email" },
    { key: "password", type: "password", label: "Password (8 or more)" },
  ] as const;

  return (
    <div className="card rise mx-auto mt-8 grid max-w-3xl overflow-hidden md:grid-cols-2">
      <div className="bg-gradient-to-br from-rose-500 via-pink-500 to-orange-400 p-8 text-white">
        <h2 className="text-3xl font-bold">Kindness is contagious.</h2>
        <p className="mt-4">Share one good deed and inspire the next one. 🌱</p>
      </div>
      <form onSubmit={submit} className="space-y-3 p-8">
        <h1 className="text-2xl font-bold">{isSignup ? "Create account" : "Welcome back"}</h1>
        {fields.filter((f) => isSignup || f.key !== "name").map((f) => (
          <input key={f.key} className="field" type={f.type} placeholder={f.label} aria-label={f.label} required
            value={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
        ))}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button disabled={busy} className="btn w-full">{busy ? "Please wait..." : isSignup ? "Sign up" : "Login"}</button>
        <button type="button" onClick={() => { setIsSignup(!isSignup); setError(""); }} className="w-full text-sm text-rose-500">
          {isSignup ? "Have an account? Login" : "New here? Sign up"}
        </button>
      </form>
    </div>
  );
}