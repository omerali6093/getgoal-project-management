'use client'
import { useState, type FormEvent } from 'react'
import { CheckSquare, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { apiUrl } from '../../lib/api'

export default function Login () {
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'login' | 'register'>('login')

  async function submit (e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const formData = new FormData(e.currentTarget)
      if (
        mode === 'register' &&
        formData.get('password') !== formData.get('confirmPassword')
      )
        throw new Error('Passwords do not match')
      formData.delete('confirmPassword')
      const res = await fetch(
        `${apiUrl()}/auth/${mode === 'login' ? 'login' : 'register'}`,
        {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(Object.fromEntries(formData))
        }
      )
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
      <form onSubmit={submit}>
        <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        {mode === 'register' && (
          <label className='f'>
            <input
              name='name'
              type='text'
              required
              maxLength={120}
              autoComplete='name'
              aria-label='Full name'
              placeholder='Full name'
            />
          </label>
        )}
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
            minLength={mode === 'register' ? 10 : undefined}
            maxLength={72}
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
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
        {mode === 'register' && (
          <label className='f'>
            <Lock size={18} />
            <input
              name='confirmPassword'
              type='password'
              required
              minLength={10}
              maxLength={72}
              autoComplete='new-password'
              aria-label='Confirm password'
              placeholder='Confirm password'
            />
          </label>
        )}
        {error && <p role='alert'>{error}</p>}
        <button disabled={busy} className='go'>
          {busy
            ? mode === 'login' ? 'Signing in…' : 'Creating account…'
            : mode === 'login' ? 'Sign in' : 'Create account'}
        </button>
        <p>
          {mode === 'login' ? 'No account yet? ' : 'Already have an account? '}
          <button
            type='button'
            className='switch'
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login')
              setError('')
            }}
          >
            {mode === 'login' ? 'Create one' : 'Sign in'}
          </button>
        </p>
      </form>
    </main>
  )
}
