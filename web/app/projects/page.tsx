"use client";
import Link from "next/link";
import Shell, { ApiForm, Field, useData } from "../../components/Shell";
import type { User } from "../../lib/api";

type Project = { id: string; title: string; client: string; status: string; deadline: string };
type Person = { id: string; name: string; role: string };

function NewProject({ done }: { done: () => void }) {
  const { data } = useData<Person[]>("/users");
  return (
    <details className="glass"><summary>New project</summary>
      <ApiForm path="/projects" label="Create project" lists={["memberIds"]} done={done}>
        <Field name="title" label="Title" /><Field name="client" label="Client" />
        <label>Description<textarea className="in" name="description" required /></label>
        <Field name="startDate" type="date" label="Start date" /><Field name="deadline" type="date" label="Deadline" />
        <label>Team members<select className="in" name="memberIds" multiple required>
          {data?.filter((p) => p.role === "EMPLOYEE").map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select></label>
      </ApiForm>
    </details>
  );
}

function Projects({ user }: { user: User }) {
  const { data, error, load } = useData<Project[]>("/projects");
  return (
    <>
      <h1>{user.role === "MANAGER" ? "All projects" : "My projects"}</h1>
      {user.role === "MANAGER" && <NewProject done={load} />}
      {error && <p role="alert">{error}</p>}
      {!data && !error && <p>Loading projects…</p>}
      {data?.length === 0 && <p className="glass">No projects yet.</p>}
      {data?.map((p) => (
        <Link key={p.id} href={`/projects/${p.id}`} className="glass bar">
          <span><b>{p.title}</b><br />{p.client}</span><span>{p.status}</span><span>Due {new Date(p.deadline).toLocaleDateString()}</span>
        </Link>
      ))}
    </>
  );
}
export default function Page() { return <Shell>{(user) => <Projects user={user} />}</Shell>; }
