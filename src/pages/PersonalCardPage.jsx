import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import RingsMark from '../components/RingsMark.jsx'
import PersonalCardView from '../components/PersonalCardView.jsx'

const STRINGS = {
  fr: { loading: 'Chargement...', notFound: 'Carte introuvable', notFoundText: "Ce lien n'est pas actif ou n'existe pas." },
  en: { loading: 'Loading...', notFound: 'Card not found', notFoundText: 'This link is not active or does not exist.' },
}

const detectLang = () => {
  try {
    return (navigator.language || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr'
  } catch {
    return 'fr'
  }
}

const Stage = ({ children }) => (
  <div className="card-stage min-h-screen text-paper flex items-center justify-center p-6 text-center">{children}</div>
)

export default function PersonalCardPage({ slug: slugProp }) {
  const params = useParams()
  const slug = (slugProp || params.slug || '').toLowerCase()
  const [lang, setLang] = useState(detectLang)
  const [profile, setProfile] = useState(null)
  const [links, setLinks] = useState([])
  const [loading, setLoading] = useState(true)

  const t = STRINGS[lang]

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      // explicit columns: the owner's account id is never exposed to visitors
      const { data: p } = await supabase
        .from('personal_profiles')
        .select('id, slug, full_name, role_title, bio, avatar_url, theme_variant, whatsapp_number')
        .eq('slug', slug)
        .maybeSingle()

      if (!active) return
      if (!p) {
        setProfile(null)
        setLoading(false)
        return
      }

      const { data: l } = await supabase
        .from('personal_links')
        .select('id, platform, label, url, sort_order, is_active')
        .eq('profile_id', p.id)
        .eq('is_active', true)
        .order('sort_order', { ascending: true })

      if (!active) return
      setProfile(p)
      setLinks(l || [])
      setLoading(false)
    }

    if (slug) load()
    else setLoading(false)
    return () => {
      active = false
    }
  }, [slug])

  useEffect(() => {
    if (profile) document.title = `${profile.full_name} | Wasla`
  }, [profile])

  if (loading) {
    return (
      <Stage>
        <div className="flex flex-col items-center gap-4 text-paper/70 text-sm">
          <RingsMark animate className="w-14 h-8 text-gold" />
          {t.loading}
        </div>
      </Stage>
    )
  }

  if (!profile) {
    return (
      <Stage>
        <div className="space-y-2">
          <RingsMark className="w-14 h-8 text-gold mx-auto mb-4" />
          <h1 className="text-xl font-semibold tracking-tight">{t.notFound}</h1>
          <p className="text-sm text-paper/60">{t.notFoundText}</p>
        </div>
      </Stage>
    )
  }

  return (
    <PersonalCardView
      profile={profile}
      links={links}
      lang={lang}
      onToggleLang={() => setLang((l) => (l === 'fr' ? 'en' : 'fr'))}
    />
  )
}
