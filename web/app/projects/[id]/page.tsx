'use client'
import { useParams } from 'next/navigation'
import Shell, { ApiForm, Field, useData } from '../../../components/Shell'
import { api, type User } from '../../../lib/api'

type Person = { user: { id: string; name: string } }
type Project = {
  title: string
  description: string
  members: Person[]
  tasks: {
    id: string
    title: string
    description: string
    status: string
    priority: string
    deadline: string
    assignees: Person[]
  }[]
}

function Detail ({ user }: { user: User }) {
  const { id } = useParams<{ id: string }>()
  const { data, error, load } = useData<Project>(`/projects/${id}`)
  if (error) return <p role='alert'>{error}</p>
  if (!data) return <p>Loading project…</p>
  return (
    <>
      <h1>{data.title}</h1>
      <p>{data.description}</p>
      {user.role === 'MANAGER' && (
        <details className='glass'>
          <summary>New task</summary>
          <ApiForm
            path={`/projects/${id}/tasks`}
            label='Create task'
            lists={['assigneeIds']}
            done={load}
          >
            <Field name='title' label='Title' />
            <label>
              Instructions
              <textarea className='in' name='description' required />
            </label>
            <label>
              Priority
              <select className='in' name='priority' defaultValue='MEDIUM'>
                <option>LOW</option>
                <option>MEDIUM</option>
                <option>HIGH</option>
                <option>URGENT</option>
              </select>
            </label>
            <Field name='startDate' type='date' label='Start date' />
            <Field name='deadline' type='date' label='Deadline' />
            <label>
              Assign to
              <select className='in' name='assigneeIds' multiple required>
                {data.members.map(({ user: m }) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>
          </ApiForm>
        </details>
      )}
      {data.tasks.length === 0 && <p className='glass'>No tasks yet.</p>}
      {data.tasks.map(t => (
        <article key={t.id} className='glass'>
          <b>{t.title}</b>
          <p>{t.description}</p>
          <p>
            {t.status.replaceAll('_', ' ')}, {t.priority} priority, due{' '}
            {new Date(t.deadline).toLocaleDateString()}
          </p>
          <p>{t.assignees.map(a => a.user.name).join(', ')}</p>
          {['ASSIGNED', 'REVISION_REQUIRED'].includes(t.status) &&
            t.assignees.some(a => a.user.id === user.id) && (
              <button
                className='go'
                onClick={() =>
                  api(`/tasks/${t.id}/start`, {})
                    .then(load)
                    .catch((e: Error) => alert(e.message))
                }
              >
                Start task
              </button>
            )}
        </article>
      ))}
    </>
  )
}
export default function Page () {
  return <Shell>{user => <Detail user={user} />}</Shell>
}
