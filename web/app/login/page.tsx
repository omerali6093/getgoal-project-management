'use client'
import { useEffect, useState, type FormEvent } from 'react'
import Image from 'next/image'
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { apiUrl, restore, type User } from '../../lib/api'
import getgoalLogo from '../../assets/getgoal-logo.png'

export default function Login () {
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [user, setUser] = useState<User | null>()

  useEffect(() => {
    restore()
      .then(setUser)
      .catch((err: Error) => {
        setError(err.message)
        setUser(null)
      })
  }, [])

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
      if (!body?.data?.user?.name)
        throw new Error(
          'The server returned an invalid authentication response'
        )
      setUser(body.data.user)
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

  async function signOut () {
    setBusy(true)
    setError('')
    try {
      const res = await fetch(`${apiUrl()}/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      })
      if (!res.ok) throw new Error('Unable to sign out. Please try again.')
      setUser(null)
      setMode('login')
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
    <main className='relative z-10 grid w-full max-w-[840px] grid-cols-1 gap-[14px] rounded-[30px] border border-[#8fd8ff33] bg-[linear-gradient(180deg,#3fb6ffb0,#0d4b8c66_30%,#0a142399_70%)] p-[14px] shadow-[inset_0_1px_0_#c9f1ff99,0_0_70px_#1ea0ff55,0_30px_60px_#000c] backdrop-blur-[26px] backdrop-saturate-[160%] sm:grid-cols-[2fr_3fr]'>
      <aside className='flex flex-col items-center justify-center gap-3 px-5 py-8 text-center'>
        <Image
          src={getgoalLogo}
          alt='GetGoal logo'
          priority
          className='h-auto w-35 object-contain mt-[-60px]'
        />
        <p className='m-0 text-[22px] font-semibold bg-gradient-to-b from-[#BDEBFF] to-[#7CCBFF] bg-clip-text text-transparent'>
          GetGoal Workspace
        </p>
        <p className='m-0 text-[14px] text-[#e0f4ff]'>Work together. Get more done.</p>
      </aside>
      {user ? (
        <section className='relative grid min-h-[260px] content-center gap-[14px] rounded-[22px] border border-white/[0.08] bg-[#0b111dd9] p-9 shadow-[0_14px_30px_#0008]'>
          <h1 className='m-0 text-[28px] font-medium'>Signed in</h1>
          <p role='status' className='m-0 text-center text-sm text-[#9aa6bd]'>
            You’re signed in as {user.name}.
          </p>
          {error && (
            <p role='alert' className='m-0 text-center text-sm text-red-300'>
              {error}
            </p>
          )}
          <button
            type='button'
            disabled={busy}
            className='cursor-pointer rounded-[14px] border-0 bg-gradient-to-b from-[#8adcff] to-[#3aaeff] p-[14px] font-semibold text-[#03121f] shadow-[inset_0_1px_0_#fff,0_8px_26px_#2ea8ff66] disabled:opacity-60'
            onClick={signOut}
          >
            {busy ? 'Signing out…' : 'Sign out'}
          </button>
        </section>
      ) : user === undefined ? (
        <section
          className='relative grid min-h-[260px] content-center gap-[14px] rounded-[22px] border border-white/[0.08] bg-[#0b111dd9] p-9 shadow-[0_14px_30px_#0008]'
          role='status'
        >
          <p className='m-0 text-center text-sm text-[#9aa6bd]'>
            Checking your session…
          </p>
        </section>
      ) : (
        <form
          onSubmit={submit}
          className='relative grid min-h-[430px] content-center gap-[14px] rounded-[22px] border border-white/[0.08] bg-[#0b111dd9] p-9 shadow-[0_14px_30px_#0008] before:absolute before:-top-px before:right-[22px] before:h-px before:w-[55%] before:bg-gradient-to-r before:from-transparent before:to-white after:absolute after:-top-[13px] after:right-[10px] after:h-[26px] after:w-[26px] after:bg-white after:[clip-path:polygon(50%_0,55%_45%,100%_50%,55%_55%,50%_100%,45%_55%,0_50%,45%_45%)] after:[filter:drop-shadow(0_0_7px_#7dd3fc)]'
        >
          <h1 className='m-0 text-[28px] font-medium'>
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>
          {mode === 'register' && (
            <label className='flex items-center gap-3 rounded-[14px] border border-white/[0.07] bg-[#1b2436] px-4 focus-within:border-[#4cc3ff] focus-within:shadow-[0_0_0_3px_#4cc3ff33]'>
              <input
                name='name'
                type='text'
                required
                maxLength={120}
                autoComplete='name'
                aria-label='Full name'
                placeholder='Full name'
                className='min-w-0 flex-1 border-0 bg-transparent py-[15px] [font:inherit] text-white outline-none placeholder:text-[#9aa6bd]'
              />
            </label>
          )}
          <label className='flex items-center gap-3 rounded-[14px] border border-white/[0.07] bg-[#1b2436] px-4 focus-within:border-[#4cc3ff] focus-within:shadow-[0_0_0_3px_#4cc3ff33]'>
            <Mail size={18} className='shrink-0 text-[#9aa6bd]' />
            <input
              name='email'
              type='email'
              required
              autoComplete='email'
              aria-label='Email address'
              placeholder='Email address'
              className='min-w-0 flex-1 border-0 bg-transparent py-[15px] [font:inherit] text-white outline-none placeholder:text-[#9aa6bd]'
            />
          </label>
          <div className='flex items-center gap-3 rounded-[14px] border border-white/[0.07] bg-[#1b2436] px-4 focus-within:border-[#4cc3ff] focus-within:shadow-[0_0_0_3px_#4cc3ff33]'>
            <Lock size={18} className='shrink-0 text-[#9aa6bd]' />
            <input
              name='password'
              type={show ? 'text' : 'password'}
              required
              minLength={mode === 'register' ? 10 : undefined}
              maxLength={72}
              autoComplete={
                mode === 'register' ? 'new-password' : 'current-password'
              }
              aria-label='Password'
              placeholder='Password'
              className='min-w-0 flex-1 border-0 bg-transparent py-[15px] [font:inherit] text-white outline-none placeholder:text-[#9aa6bd]'
            />
            <button
              type='button'
              onClick={() => setShow(!show)}
              aria-label={show ? 'Hide password' : 'Show password'}
              className='cursor-pointer border-0 bg-transparent p-0 text-[#7dd3fc]'
            >
              {show ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>
          </div>
          {mode === 'register' && (
            <label className='flex items-center gap-3 rounded-[14px] border border-white/[0.07] bg-[#1b2436] px-4 focus-within:border-[#4cc3ff] focus-within:shadow-[0_0_0_3px_#4cc3ff33]'>
              <Lock size={18} className='shrink-0 text-[#9aa6bd]' />
              <input
                name='confirmPassword'
                type='password'
                required
                minLength={10}
                maxLength={72}
                autoComplete='new-password'
                aria-label='Confirm password'
                placeholder='Confirm password'
                className='min-w-0 flex-1 border-0 bg-transparent py-[15px] [font:inherit] text-white outline-none placeholder:text-[#9aa6bd]'
              />
            </label>
          )}
          {error && (
            <p role='alert' className='m-0 text-center text-sm text-red-300'>
              {error}
            </p>
          )}
          <button
            disabled={busy}
            className='cursor-pointer rounded-[14px] border-0 bg-gradient-to-b from-[#8adcff] to-[#3aaeff] p-[14px] font-semibold text-[#03121f] shadow-[inset_0_1px_0_#fff,0_8px_26px_#2ea8ff66] disabled:opacity-60'
          >
            {busy
              ? mode === 'login'
                ? 'Signing in…'
                : 'Creating account…'
              : mode === 'login'
              ? 'Sign in'
              : 'Create account'}
          </button>
          <p className='m-0 text-center text-sm text-[#9aa6bd]'>
            {mode === 'login'
              ? 'No account yet? '
              : 'Already have an account? '}
            <button
              type='button'
              className='cursor-pointer border-0 bg-transparent p-0 text-[#7dd3fc] underline'
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login')
                setError('')
              }}
            >
              {mode === 'login' ? 'Create one' : 'Sign in'}
            </button>
          </p>
        </form>
      )}
    </main>
  )
}
