// Supabase Edge Function: lets ONLY the admin create personal-card accounts
// and reset their passwords. Public sign-up can stay switched off.
import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })

  try {
    const url = Deno.env.get('SUPABASE_URL')!

    // 1. who is calling? ask the database, as the caller, whether he is the admin
    const caller = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    })
    const { data: isAdmin, error: adminError } = await caller.rpc('is_admin')
    if (adminError || isAdmin !== true) return json({ error: 'Not allowed' }, 403)

    // 2. only now use the service key
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const body = await req.json()

    if (body.action === 'create') {
      const name = String(body.name ?? '').trim()
      const email = String(body.email ?? '').trim().toLowerCase()
      const password = String(body.password ?? '')
      if (!name || !/^\S+@\S+\.\S+$/.test(email)) return json({ error: 'Name and a valid email are required' }, 400)
      if (password.length < 8) return json({ error: 'Password needs at least 8 characters' }, 400)

      const { data, error } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: name },
      })
      if (error) return json({ error: error.message }, 400)
      return json({ user_id: data.user.id })
    }

    if (body.action === 'reset') {
      const userId = String(body.user_id ?? '')
      const password = String(body.password ?? '')
      if (!userId || password.length < 8) return json({ error: 'A user and a password of 8+ characters are required' }, 400)
      const { error } = await admin.auth.admin.updateUserById(userId, { password })
      if (error) return json({ error: error.message }, 400)
      return json({ ok: true })
    }

    return json({ error: 'Unknown action' }, 400)
  } catch (err) {
    return json({ error: String(err) }, 500)
  }
})