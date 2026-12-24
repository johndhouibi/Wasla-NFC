import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { AuthShell } from '../components/DashShell.jsx'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    const { error: err } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (err) setError(err.message)
  }

  return (
    <AuthShell>
      <form onSubmit={submit} className="panel space-y-5 text-ink">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Admin sign in</h1>
          <p className="text-sm text-mute mt-1">Wasla administration.</p>
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <label className="block">
          <span className="mb-1 block text-xs text-mute">Email</span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field" autoComplete="email" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-mute">Password</span>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="field" autoComplete="current-password" />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="w-full inline-flex items-center justify-center rounded-full bg-gold text-ink px-5 py-2.5 text-sm font-semibold transition hover:-translate-y-px disabled:opacity-50"
        >
          {busy ? '...' : 'Sign in'}
        </button>
      </form>
    </AuthShell>
  )
}
