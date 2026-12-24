import { useEffect, useState } from 'react'
import { supabase } from './supabase'

// Packs, prices and the order number come from the database, so you can change
// them from the admin. If the database is unreachable the website keeps its built-in defaults.
export default function useSiteData() {
  const [state, setState] = useState({ packs: null, whatsapp: null })

  useEffect(() => {
    let active = true
    ;(async () => {
      const [p, s] = await Promise.all([
        supabase.from('site_packs').select('*').eq('active', true).order('sort_order'),
        supabase.from('site_settings').select('key, value'),
      ])
      if (!active) return
      setState({
        packs: p.error || !p.data?.length ? null : p.data,
        whatsapp: s.data?.find((r) => r.key === 'order_whatsapp')?.value || null,
      })
    })()
    return () => {
      active = false
    }
  }, [])

  return state
}
