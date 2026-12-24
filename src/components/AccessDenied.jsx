import { supabase } from '../lib/supabase'
import { AuthShell } from './DashShell.jsx'

export default function AccessDenied({ title, text, links = [], signOutLabel = 'Sign out' }) {
  return (
    <AuthShell>
      <div className="panel space-y-5 text-ink text-center">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm text-mute leading-relaxed">{text}</p>
        <div className="flex flex-col gap-2">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="btn-ghost">
              {l.label}
            </a>
          ))}
          <button onClick={() => supabase.auth.signOut()} className="btn-primary">
            {signOutLabel}
          </button>
        </div>
      </div>
    </AuthShell>
  )
}
