"use client";
import Shell, { ApiForm, Field, useData } from "../../components/Shell";

function Team() {
  const { data, error, load } = useData<{ id: string; name: string; email: string; department: string | null }[]>("/users");
  return (
    <>
      <h1>Team</h1>
      <details className="glass"><summary>Add employee</summary>
        <ApiForm path="/users" label="Add employee" done={load}>
          <Field name="name" label="Name" /><Field name="email" type="email" label="Email" />
          <Field name="password" type="password" label="Temporary password (10+ characters)" />
          <label>Department<select className="in" name="department"><option>DESIGN</option><option>VIDEO</option><option>SALES</option></select></label>
        </ApiForm>
      </details>
      {error && <p role="alert">{error}</p>}
      {data?.map((u) => <div key={u.id} className="glass bar"><b>{u.name}</b><span>{u.email}</span><span>{u.department ?? "MANAGER"}</span></div>)}
    </>
  );
}
export default function Page() { return <Shell>{() => <Team />}</Shell>; }
