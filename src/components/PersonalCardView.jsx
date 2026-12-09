import { useState } from 'react'
import { UserPlus, Share2, ArrowUpRight, Check } from 'lucide-react'
import RingsMark from './RingsMark.jsx'
import { PlatformIcon, PLATFORM_LABELS } from './BrandIcons.jsx'
import { buildVcf, getInitials, normalizeUrl } from '../lib/personal.js'

const STRINGS = {
  fr: { save: 'Ajouter aux contacts', share: 'Partager', copied: 'Lien copié' },
  en: { save: 'Save contact', share: 'Share', copied: 'Link copied' },
}

const lightTexture = {
  backgroundImage:
    'repeating-linear-gradient(135deg, rgba(0,0,0,0.035) 0 2px, transparent 2px 16px)',
}

export default function PersonalCardView({ profile, links = [], lang = 'fr', embedded = false, preview = false, onToggleLang }) {
  const t = STRINGS[lang] || STRINGS.fr
  const [copied, setCopied] = useState(false)
  const dark = profile.theme_variant !== 'light_minimal'

  const shown = links.filter((l) => l.is_active !== false)
  const allLinks = [...shown]
  if (profile.whatsapp_number && !allLinks.some((l) => l.platform === 'whatsapp')) {
    allLinks.unshift({ id: 'auto-whatsapp', platform: 'whatsapp', label: 'WhatsApp', url: '' })
  }

  const cardUrl = `${window.location.origin}/p/${profile.slug || ''}`

  const downloadVcf = () => {
    const blob = new Blob([buildVcf(profile, shown, profile.slug ? cardUrl : '')], { type: 'text/vcard;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${profile.slug || 'contact'}.vcf`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: profile.full_name, text: profile.role_title || '', url: cardUrl })
        return
      }
      await navigator.clipboard.writeText(cardUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* the visitor closed the share sheet */
    }
  }

  const frame = embedded ? 'rounded-[2rem] overflow-hidden' : 'min-h-screen'
  const surface = dark ? 'card-stage text-paper' : 'bg-page text-ink'

  return (
    <div
      className={`relative flex justify-center px-4 py-10 ${frame} ${surface}`}
      style={dark ? undefined : lightTexture}
    >
      <svg
        className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-24 w-[40rem] max-w-none h-[40rem] opacity-80"
        viewBox="0 0 400 400"
        fill="none"
        aria-hidden="true"
      >
        <path
          className="arc-draw-anim"
          pathLength="1"
          d="M 30 300 A 190 190 0 1 1 370 300"
          stroke="#F5C400"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      <div className="relative z-10 w-full max-w-sm flex flex-col items-center">
        {onToggleLang && (
          <button
            type="button"
            onClick={onToggleLang}
            className={`self-end rounded-full border px-3 py-1 text-xs font-semibold transition hover:border-gold ${
              dark ? 'border-white/20 bg-white/5 text-paper/80' : 'border-line bg-paper text-ink'
            }`}
          >
            {lang === 'fr' ? 'EN' : 'FR'}
          </button>
        )}

        {/* avatar with the tap ripple */}
        <div className={`relative w-28 h-28 grid place-items-center ${onToggleLang ? 'mt-4' : 'mt-8'}`}>
          <span className="tap-burst absolute inset-0 rounded-full border-2 border-gold" />
          <span className="ripple absolute inset-0 rounded-full border border-gold" />
          <span className="ripple d2 absolute inset-0 rounded-full border border-gold" />
          <span className="ripple d3 absolute inset-0 rounded-full border border-gold" />
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.full_name}
              className="pop-in relative w-28 h-28 rounded-[1.9rem] object-cover ring-2 ring-gold"
            />
          ) : (
            <div className="pop-in relative w-28 h-28 rounded-[1.9rem] bg-gold text-ink grid place-items-center text-3xl font-semibold">
              {getInitials(profile.full_name)}
            </div>
          )}
        </div>

        <div className="enter text-center mt-6 space-y-2" style={{ '--i': 0 }}>
          <h1 className="text-3xl font-semibold tracking-tight leading-tight">{profile.full_name}</h1>
          {profile.role_title && (
            <p className={`text-sm font-medium ${dark ? 'text-gold' : 'text-mute'}`}>{profile.role_title}</p>
          )}
          <span className="block mx-auto w-8 h-0.5 bg-gold" />
          {profile.bio && (
            <p className={`leading-relaxed max-w-xs mx-auto ${dark ? 'text-paper/65' : 'text-mute'}`}>{profile.bio}</p>
          )}
        </div>

        {/* actions */}
        <div className="enter mt-7 w-full grid grid-cols-2 gap-3" style={{ '--i': 1 }}>
          <button
            type="button"
            onClick={downloadVcf}
            className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold transition hover:-translate-y-px ${
              dark
                ? 'bg-gold text-ink hover:shadow-[0_12px_28px_-12px_rgba(245,196,0,0.7)]'
                : 'bg-ink text-paper hover:bg-ink-soft'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>{t.save}</span>
          </button>
          <button
            type="button"
            onClick={share}
            className={`inline-flex items-center justify-center gap-2 rounded-full border px-4 py-3 text-sm font-semibold transition hover:border-gold ${
              dark ? 'border-white/25 text-paper' : 'border-line text-ink bg-paper'
            }`}
          >
            {copied ? <Check className="w-4 h-4 text-gold" /> : <Share2 className="w-4 h-4" />}
            <span>{copied ? t.copied : t.share}</span>
          </button>
        </div>

        {/* links */}
        <div className="mt-5 w-full space-y-3">
          {allLinks.map((item, i) => {
            const href = normalizeUrl(item.platform, item.url, profile.whatsapp_number)
            const title = item.label || PLATFORM_LABELS[item.platform] || 'Link'
            return (
              <a
                key={item.id || `${item.platform}-${i}`}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={preview ? (e) => e.preventDefault() : undefined}
                style={{ '--i': i + 2 }}
                className={`enter group flex items-center gap-4 w-full rounded-2xl px-4 py-3.5 transition duration-300 hover:-translate-y-0.5 ${
                  dark
                    ? 'border border-white/12 bg-white/[0.05] hover:border-gold/70'
                    : 'border border-line bg-paper hover:border-ink'
                }`}
              >
                <span
                  className={`grid place-items-center w-10 h-10 rounded-xl transition ${
                    dark ? 'bg-white/10 text-gold group-hover:bg-gold group-hover:text-ink' : 'bg-ink text-gold'
                  }`}
                >
                  <PlatformIcon platform={item.platform} className="w-5 h-5" />
                </span>
                <span className="flex-1 font-semibold tracking-tight">{title}</span>
                <ArrowUpRight
                  className={`w-4 h-4 transition group-hover:text-gold ${dark ? 'text-paper/40' : 'text-mute'}`}
                />
              </a>
            )
          })}
        </div>

        <a
          href="/"
          onClick={preview ? (e) => e.preventDefault() : undefined}
          className={`enter mt-10 flex items-center gap-3 text-xs ${dark ? 'text-paper/45' : 'text-mute'}`}
          style={{ '--i': allLinks.length + 3 }}
        >
          <RingsMark className="w-7 h-4 text-gold" />
          <span>Wasla NFC</span>
        </a>
      </div>
    </div>
  )
}
