"use client";
import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { api, restore, type User } from "../lib/api";

export default function Shell({ children }: { children: (user: User) => ReactNode }) {
  const [user, setUser] = useState<User>();
  useEffect(() => { restore().then(setUser).catch(() => {}); }, []);
  if (!user) return <p role="status">Loading…</p>;
  return (
    <div className="shell">
      <nav className="glass bar">
        <b>TeamFlow</b>
        <div className="flex gap-5"><Link href="/projects">Projects</Link>{user.role === "MANAGER" && <Link href="/team">Team</Link>}</div>
        <button onClick={async () => { await api("/auth/logout", {}); location.assign("/login"); }}>Sign out</button>
      </nav>
      {children(user)}
    </div>
  );
}

// Multi-selects are sent as arrays
export function ApiForm({ path, label, lists = [], done, children }: { path: string; label: string; lists?: string[]; done: () => void; children: ReactNode }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, data = new FormData(form);
    const body: Record<string, unknown> = Object.fromEntries(data);
    lists.forEach((key) => (body[key] = data.getAll(key)));
    setBusy(true); setError("");
    try { await api(path, body); form.reset(); done(); }
    catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit}>{children}{error && <p role="alert">{error}</p>}<button className="go" disabled={busy}>{label}</button></form>;
}

export const Field = ({ name, type = "text", label }: { name: string; type?: string; label: string }) =>
  <label>{label}<input className="in" name={name} type={type} required /></label>;

export function useData<T>(path: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const load = () => api<T>(path).then(setData).catch((e: Error) => setError(e.message));
  useEffect(() => { load(); }, [path]);
  return { data, error, load };
}
