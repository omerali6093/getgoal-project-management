'use client'
import { useState, type FormEvent } from 'react'
import { CheckSquare, Eye, EyeOff, Lock, Mail } from 'lucide-react'

export default function Login () {
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [name, setName] = useState('')

  async function submit (e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)))
      })
      const body = await res.json().catch(() => null)
      if (!res.ok)
        throw new Error(
          body?.error ?? 'Too many attempts or server error. Try again later.'
        )
      location.assign('/projects')
    } catch (err) {
      setError(
        err instanceof TypeError
          ? 'Can’t reach the server. Check your connection.'
          : (err as Error).message
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <main>
      <aside>
        <CheckSquare size={56} />
        <p>TeamFlow</p>
        <p>Work together. Get more done.</p>
      </aside>
      {name ? (
        <p role='status'>Signed in as {name}.</p>
      ) : (
        <form onSubmit={submit}>
          <h1>Welcome back</h1>
          <label className='f'>
            <Mail size={18} />
            <input
              name='email'
              type='email'
              required
              autoComplete='email'
              aria-label='Email address'
              placeholder='Email address'
            />
          </label>
          <div className='f'>
            <Lock size={18} />
            <input
              name='password'
              type={show ? 'text' : 'password'}
              required
              autoComplete='current-password'
              aria-label='Password'
              placeholder='Password'
            />
            <button
              type='button'
              onClick={() => setShow(!show)}
              aria-label={show ? 'Hide password' : 'Show password'}
            >
              {show ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>
          </div>
          {error && <p role='alert'>{error}</p>}
          <button disabled={busy} className='go'>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
          <p>No account? Ask your manager.</p>
        </form>
      )}
    </main>
  )
}
