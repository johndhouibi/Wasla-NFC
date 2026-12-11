import { useEffect, useState } from 'react'
import { supabase } from './supabase'

// Asks the DATABASE whether the signed-in account is the admin.
// The admin email never appears in the website code.
export default function useAdminStatus() {
  const [state, setState] = useState({ loading: true, session: null, isAdmin: false })

  useEffect(() => {
    let active = true

    const check = async (session) => {
      if (!session) {
        if (active) setState({ loading: false, session: null, isAdmin: false })
        return
      }
      const { data, error } = await supabase.rpc('is_admin')
      if (active) setState({ loading: false, session, isAdmin: !error && data === true })
    }

    supabase.auth.getSession().then(({ data }) => check(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      // run outside the callback, so the auth library never waits on itself
      setTimeout(() => check(session), 0)
    })
    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  return state
}
