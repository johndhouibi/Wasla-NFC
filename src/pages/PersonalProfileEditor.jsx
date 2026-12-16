import React, { useEffect, useRef, useState } from 'react'
import { LogOut, Plus, ArrowUp, ArrowDown, X, Download, Copy, ExternalLink } from 'lucide-react'
import { QRCodeCanvas } from 'qrcode.react'
import { supabase } from '../lib/supabase'
import { AuthShell, Brand, ArcBg } from '../components/DashShell.jsx'
import PersonalCardView from '../components/PersonalCardView.jsx'
import { getInitials, resizeImage, slugify } from '../lib/personal.js'

const PLATFORMS = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'website', label: 'Website' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'custom', label: 'Custom' },
]

const MAX_LINKS = 12

const newKey = () => (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()))

const defaultLinks = () =>
  ['instagram', 'facebook', 'tiktok', 'linkedin'].map((platform, i) => ({
    _k: newKey(),
    platform,
    label: PLATFORMS.find((p) => p.value === platform).label,
    url: '',
    sort_order: i,
    is_active: true,
  }))

const STRINGS = {
  fr: {
    loading: 'Chargement...',
    signInTitle: 'Ma carte personnelle',
    signInSub: 'Connectez-vous avec les identifiants envoyés par Wasla.',
    email: 'Email',
    password: 'Mot de passe',
    signIn: 'Se connecter',
    signUp: 'Créer mon compte',
    signUpSub: 'Créez votre carte personnelle en une minute.',
    fullNameField: 'Nom complet',
    passwordHint: '8 caractères minimum',
    haveAccount: 'J’ai déjà un compte',
    noAccount: 'Pas encore de compte ? Contactez Wasla pour recevoir vos identifiants.',
    confirmSent: 'Compte créé. Vérifiez votre email pour confirmer, puis connectez-vous.',
    passwordShort: 'Le mot de passe doit contenir au moins 8 caractères.',
    signOut: 'Déconnexion',
    title: 'Ma carte personnelle',
    subtitle: "Modifiez votre profil : l'aperçu se met à jour en direct.",
    photo: 'Photo de profil',
    upload: 'Choisir une photo',
    uploading: 'Envoi...',
    photoHint: 'Photo carrée conseillée, réduite automatiquement.',
    photoDone: 'Photo mise à jour',
    name: 'Nom ou marque',
    slug: 'Lien de votre carte',
    role: 'Titre ou métier',
    whatsapp: 'Numéro WhatsApp',
    bio: 'Présentation',
    theme: 'Style de la carte',
    dark: 'Noir et or',
    light: 'Clair et noir',
    links: 'Vos liens',
    addLink: 'Ajouter un lien',
    active: 'Actif',
    label: 'Titre du bouton',
    urlPh: 'Lien ou @pseudo',
    waPh: 'Numéro ou lien wa.me (vide = numéro ci-dessus)',
    save: 'Enregistrer ma carte',
    saving: 'Enregistrement...',
    saved: 'Carte enregistrée',
    preview: 'Aperçu en direct',
    open: 'Voir ma carte',
    copy: 'Copier le lien',
    copied: 'Lien copié',
    qr: 'Mon QR code',
    downloadQr: 'Télécharger le QR code',
    qrHint: "À imprimer, ou à ajouter à votre signature. Votre carte NFC ouvre ce même lien.",
    needName: 'Le nom et le lien de la carte sont obligatoires.',
    slugBad: 'Le lien doit contenir 3 à 40 caractères (lettres, chiffres, tirets).',
    slugTaken: 'Ce lien est déjà utilisé, choisissez-en un autre.',
    notImage: 'Choisissez une image (JPG, PNG, WEBP).',
    tooBig: 'Image trop lourde (8 Mo maximum).',
    maxLinks: `Maximum ${MAX_LINKS} liens.`,
    yourName: 'Votre nom',
    up: 'Monter',
    down: 'Descendre',
    remove: 'Supprimer',
  },
  en: {
    loading: 'Loading...',
    signInTitle: 'My personal card',
    signInSub: 'Sign in with the login Wasla sent you.',
    email: 'Email',
    password: 'Password',
    signIn: 'Sign in',
    signUp: 'Create my account',
    signUpSub: 'Create your personal card in one minute.',
    fullNameField: 'Full name',
    passwordHint: 'At least 8 characters',
    haveAccount: 'I already have an account',
    noAccount: 'No account yet? Contact Wasla to receive your login.',
    confirmSent: 'Account created. Check your email to confirm, then sign in.',
    passwordShort: 'The password needs at least 8 characters.',
    signOut: 'Sign out',
    title: 'My personal card',
    subtitle: 'Edit your profile: the preview updates live.',
    photo: 'Profile photo',
    upload: 'Choose a photo',
    uploading: 'Uploading...',
    photoHint: 'Square photo recommended, resized automatically.',
    photoDone: 'Photo updated',
    name: 'Name or brand',
    slug: 'Your card link',
    role: 'Title or job',
    whatsapp: 'WhatsApp number',
    bio: 'About you',
    theme: 'Card style',
    dark: 'Black and gold',
    light: 'Light and black',
    links: 'Your links',
    addLink: 'Add a link',
    active: 'Active',
    label: 'Button title',
    urlPh: 'Link or @handle',
    waPh: 'Number or wa.me link (empty = number above)',
    save: 'Save my card',
    saving: 'Saving...',
    saved: 'Card saved',
    preview: 'Live preview',
    open: 'View my card',
    copy: 'Copy link',
    copied: 'Link copied',
    qr: 'My QR code',
    downloadQr: 'Download QR code',
    qrHint: 'Print it, or add it to your signature. Your NFC card opens this same link.',
    needName: 'Name and card link are required.',
    slugBad: 'The link needs 3 to 40 characters (letters, numbers, dashes).',
    slugTaken: 'This link is already taken, choose another one.',
    notImage: 'Choose an image (JPG, PNG, WEBP).',
    tooBig: 'Image too large (8 MB maximum).',
    maxLinks: `Maximum ${MAX_LINKS} links.`,
    yourName: 'Your name',
    up: 'Move up',
    down: 'Move down',
    remove: 'Remove',
  },
}

const detectLang = () => {
  try {
    return (navigator.language || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr'
  } catch {
    return 'fr'
  }
}

function Field({ label, children, className = '', hint }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 flex items-center justify-between text-xs text-mute">
        <span>{label}</span>
        {hint && <span>{hint}</span>}
      </span>
      {children}
    </label>
  )
}

export default function PersonalProfileEditor() {
  const [lang, setLang] = useState(detectLang)
  const t = STRINGS[lang]

  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')

  const [loading, setLoading] = useState(false)
  const [profileId, setProfileId] = useState(null)
  const [fullName, setFullName] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [roleTitle, setRoleTitle] = useState('')
  const [bio, setBio] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [themeVariant, setThemeVariant] = useState('dark_gold')
  const [whatsappNumber, setWhatsappNumber] = useState('')
  const [links, setLinks] = useState(defaultLinks)

  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [notice, setNotice] = useState(null)
  const qrRef = useRef(null)

  const user = session?.user || null

  const notify = (type, text) => {
    setNotice({ type, text })
    setTimeout(() => setNotice(null), 4500)
  }

  // ---------- auth ----------
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setAuthLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => listener.subscription.unsubscribe()
  }, [])

  const handleLogin = async (e) => {
    e.preventDefault()
    setAuthError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setAuthError(error.message)
  }

  // ---------- load ----------
  useEffect(() => {
    if (!user) return
    let active = true

    async function load() {
      setLoading(true)
      const { data: p } = await supabase.from('personal_profiles').select('*').eq('user_id', user.id).maybeSingle()
      if (!active) return

      if (p) {
        setProfileId(p.id)
        setFullName(p.full_name || '')
        setSlug(p.slug || '')
        setSlugTouched(true)
        setRoleTitle(p.role_title || '')
        setBio(p.bio || '')
        setAvatarUrl(p.avatar_url || '')
        setThemeVariant(p.theme_variant || 'dark_gold')
        setWhatsappNumber(p.whatsapp_number || '')
        const { data: ls } = await supabase
          .from('personal_links')
          .select('*')
          .eq('profile_id', p.id)
          .order('sort_order', { ascending: true })
        if (!active) return
        setLinks(ls && ls.length ? ls.map((l) => ({ ...l, _k: l.id })) : defaultLinks())
      } else {
        setProfileId(null)
        const guess = user.user_metadata?.full_name || ''
        setFullName(guess)
        setSlug(slugify(guess))
        setSlugTouched(false)
        setLinks(defaultLinks())
      }
      setLoading(false)
    }

    load()
    return () => {
      active = false
    }
  }, [user?.id])

  // ---------- links list ----------
  const updateLink = (index, patch) =>
    setLinks((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)))

  const addLink = () => {
    if (links.length >= MAX_LINKS) {
      notify('error', t.maxLinks)
      return
    }
    setLinks((prev) => [
      ...prev,
      { _k: newKey(), platform: 'custom', label: '', url: '', sort_order: prev.length, is_active: true },
    ])
  }

  const removeLink = (index) =>
    setLinks((prev) => prev.filter((_, i) => i !== index).map((item, i) => ({ ...item, sort_order: i })))

  const moveLink = (index, direction) => {
    const target = index + direction
    if (target < 0 || target >= links.length) return
    setLinks((prev) => {
      const copy = [...prev]
      ;[copy[index], copy[target]] = [copy[target], copy[index]]
      return copy.map((item, i) => ({ ...item, sort_order: i }))
    })
  }

  // ---------- avatar ----------
  const handleAvatar = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !user) return
    if (!file.type.startsWith('image/')) return notify('error', t.notImage)
    if (file.size > 8 * 1024 * 1024) return notify('error', t.tooBig)

    setUploading(true)
    try {
      const blob = await resizeImage(file, 512)
      const ext = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg'
      const path = `${user.id}/avatar-${Date.now()}.${ext}`
      const { error } = await supabase.storage
        .from('avatars')
        .upload(path, blob, { contentType: blob.type, cacheControl: '31536000' })
      if (error) throw error
      const { data } = supabase.storage.from('avatars').getPublicUrl(path)
      setAvatarUrl(data.publicUrl)
      notify('success', t.photoDone)
    } catch (err) {
      notify('error', err.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  // ---------- save ----------
  const handleSave = async (e) => {
    e.preventDefault()
    if (!user) return

    const cleanSlug = slugify(slug || fullName)
    if (!fullName.trim() || !cleanSlug) return notify('error', t.needName)
    if (cleanSlug.length < 3) return notify('error', t.slugBad)

    setSaving(true)
    try {
      const payload = {
        user_id: user.id,
        account_email: user.email || '',
        slug: cleanSlug,
        full_name: fullName.trim().slice(0, 80),
        role_title: roleTitle.trim().slice(0, 80),
        bio: bio.trim().slice(0, 300),
        avatar_url: avatarUrl.trim(),
        theme_variant: themeVariant,
        whatsapp_number: whatsappNumber.trim().slice(0, 30),
      }

      let id = profileId
      if (id) {
        const { error } = await supabase.from('personal_profiles').update(payload).eq('id', id)
        if (error) throw error
      } else {
        const { data, error } = await supabase.from('personal_profiles').insert(payload).select('id').single()
        if (error) throw error
        id = data.id
        setProfileId(id)
      }
      setSlug(cleanSlug)

      // links are replaced in ONE database transaction: either all saved, or nothing changes
      const rows = links
        .filter((l) => l.platform === 'whatsapp' || (l.url && l.url.trim()))
        .slice(0, MAX_LINKS)
        .map((l, i) => ({
          platform: l.platform,
          label: (l.label || PLATFORMS.find((p) => p.value === l.platform)?.label || 'Link').trim().slice(0, 40),
          url: (l.url || '').trim().slice(0, 500),
          sort_order: i,
          is_active: Boolean(l.is_active),
        }))
      const { error: linksError } = await supabase.rpc('save_personal_links', { p_profile_id: id, p_links: rows })
      if (linksError) throw linksError

      notify('success', t.saved)
    } catch (err) {
      notify('error', err.code === '23505' ? t.slugTaken : err.message || 'Could not save')
    } finally {
      setSaving(false)
    }
  }

  const cardUrl = `${window.location.origin}/p/${slugify(slug)}`

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(cardUrl)
      notify('success', t.copied)
    } catch {
      notify('error', cardUrl)
    }
  }

  const downloadQr = () => {
    const canvas = qrRef.current?.querySelector('canvas')
    if (!canvas) return
    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/png')
    a.download = `qr-${slugify(slug) || 'card'}.png`
    a.click()
  }

  const langButton = (
    <button type="button" onClick={() => setLang((l) => (l === 'fr' ? 'en' : 'fr'))} className="btn-ghost">
      {lang === 'fr' ? 'EN' : 'FR'}
    </button>
  )

  // ---------- screens ----------
  if (authLoading) {
    return <div className="min-h-screen bg-page text-mute flex items-center justify-center text-sm">{t.loading}</div>
  }

  if (!session) {
    return (
      <AuthShell>
        <form onSubmit={handleLogin} className="panel space-y-5 text-ink">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">{t.signInTitle}</h1>
              <p className="text-sm text-mute mt-1">{t.signInSub}</p>
            </div>
            {langButton}
          </div>
          {authError && <p className="text-sm text-danger">{authError}</p>}
          <Field label={t.email}>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
              autoComplete="email"
            />
          </Field>
          <Field label={t.password}>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field"
              autoComplete="current-password"
            />
          </Field>
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center rounded-full bg-gold text-ink px-5 py-2.5 text-sm font-semibold transition hover:-translate-y-px hover:shadow-[0_12px_28px_-12px_rgba(245,196,0,0.7)]"
          >
            {t.signIn}
          </button>
          <p className="text-center text-sm text-mute">{t.noAccount}</p>
        </form>
      </AuthShell>
    )
  }

  const previewProfile = {
    slug: slugify(slug) || 'your-link',
    full_name: fullName || t.yourName,
    role_title: roleTitle,
    bio,
    avatar_url: avatarUrl,
    theme_variant: themeVariant,
    whatsapp_number: whatsappNumber,
  }
  const previewLinks = links
    .filter((l) => l.is_active && (l.platform === 'whatsapp' ? l.url || whatsappNumber : l.url?.trim()))
    .map((l) => ({ ...l, id: l._k }))

  return (
    <div className="min-h-screen bg-page text-ink">
      <div className="card-stage text-paper relative overflow-hidden">
        <ArcBg />
        <div className="relative z-10 max-w-6xl mx-auto px-5 md:px-10 pt-8 pb-10 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-4">
            <Brand />
            <div>
              <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">{t.title}</h1>
              <p className="text-sm text-paper/60 mt-1">{t.subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {langButton}
            <button onClick={() => supabase.auth.signOut()} className="btn-ghost">
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.signOut}</span>
            </button>
          </div>
        </div>
      </div>

      {notice && (
        <div
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full px-5 py-3 text-sm font-medium shadow-xl ${
            notice.type === 'error' ? 'bg-paper border border-danger text-danger' : 'bg-ink text-paper'
          }`}
        >
          {notice.text}
        </div>
      )}

      <div className="max-w-6xl mx-auto px-5 md:px-10 py-10">
        {loading ? (
          <p className="text-sm text-mute">{t.loading}</p>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* form */}
            <form onSubmit={handleSave} className="lg:col-span-7 space-y-6">
              <section className="panel space-y-5">
                <div className="flex items-center gap-4">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="" className="w-20 h-20 rounded-2xl object-cover border border-line" />
                  ) : (
                    <div className="w-20 h-20 rounded-2xl bg-gold text-ink grid place-items-center text-xl font-semibold">
                      {getInitials(fullName || 'W')}
                    </div>
                  )}
                  <div>
                    <label className="btn-primary cursor-pointer">
                      <span>{uploading ? t.uploading : t.upload}</span>
                      <input type="file" accept="image/*" onChange={handleAvatar} disabled={uploading} className="hidden" />
                    </label>
                    <p className="text-xs text-mute mt-2">{t.photoHint}</p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label={t.name}>
                    <input
                      value={fullName}
                      maxLength={80}
                      onChange={(e) => {
                        setFullName(e.target.value)
                        if (!slugTouched) setSlug(slugify(e.target.value))
                      }}
                      className="field"
                      placeholder="Karim Trabelsi"
                    />
                  </Field>
                  <Field label={t.slug}>
                    <div className="flex items-center rounded-xl border border-line bg-soft focus-within:border-ink focus-within:bg-paper transition">
                      <span className="pl-3.5 text-sm text-mute">/p/</span>
                      <input
                        value={slug}
                        maxLength={40}
                        onChange={(e) => {
                          setSlug(slugify(e.target.value))
                          setSlugTouched(true)
                        }}
                        className="w-full bg-transparent px-1.5 py-2.5 text-sm outline-none"
                        placeholder="karim-trabelsi"
                      />
                    </div>
                  </Field>
                  <Field label={t.role}>
                    <input
                      value={roleTitle}
                      maxLength={80}
                      onChange={(e) => setRoleTitle(e.target.value)}
                      className="field"
                      placeholder="Conseiller immobilier, Sfax"
                    />
                  </Field>
                  <Field label={t.whatsapp}>
                    <input
                      value={whatsappNumber}
                      maxLength={30}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      className="field"
                      placeholder="+216 20 000 000"
                    />
                  </Field>
                </div>

                <Field label={t.bio} hint={`${bio.length}/300`}>
                  <textarea
                    rows={3}
                    maxLength={300}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="field resize-none"
                  />
                </Field>

                <div>
                  <span className="mb-2 block text-xs text-mute">{t.theme}</span>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: 'dark_gold', label: t.dark, bg: '#000', fg: '#F5C400' },
                      { value: 'light_minimal', label: t.light, bg: '#fff', fg: '#000' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setThemeVariant(opt.value)}
                        className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition ${
                          themeVariant === opt.value ? 'border-ink ring-1 ring-ink' : 'border-line hover:border-ink'
                        }`}
                      >
                        <span
                          className="w-8 h-8 rounded-lg border border-line grid place-items-center"
                          style={{ background: opt.bg }}
                        >
                          <span className="w-3 h-0.5 rounded" style={{ background: opt.fg }} />
                        </span>
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              <section className="panel space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold tracking-tight">{t.links}</h2>
                  <button type="button" onClick={addLink} className="btn-ghost">
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.addLink}</span>
                  </button>
                </div>

                {links.map((item, idx) => (
                  <div key={item._k} className="rounded-2xl border border-line bg-soft p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={item.platform}
                        onChange={(e) => {
                          const platform = e.target.value
                          const wasDefault =
                            !item.label || PLATFORMS.some((p) => p.label === item.label)
                          updateLink(idx, {
                            platform,
                            ...(wasDefault ? { label: PLATFORMS.find((p) => p.value === platform)?.label || '' } : {}),
                          })
                        }}
                        className="field-sm"
                      >
                        {PLATFORMS.map((p) => (
                          <option key={p.value} value={p.value}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                      <input
                        value={item.label}
                        maxLength={40}
                        onChange={(e) => updateLink(idx, { label: e.target.value })}
                        placeholder={t.label}
                        className="field-sm flex-1 min-w-[8rem]"
                      />
                      <label className="inline-flex items-center gap-1.5 text-xs text-mute">
                        <input
                          type="checkbox"
                          checked={Boolean(item.is_active)}
                          onChange={(e) => updateLink(idx, { is_active: e.target.checked })}
                          className="accent-black"
                        />
                        {t.active}
                      </label>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveLink(idx, -1)}
                          title={t.up}
                          aria-label={t.up}
                          className="grid place-items-center w-7 h-7 rounded-lg border border-line bg-paper hover:border-ink"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveLink(idx, 1)}
                          title={t.down}
                          aria-label={t.down}
                          className="grid place-items-center w-7 h-7 rounded-lg border border-line bg-paper hover:border-ink"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeLink(idx)}
                          title={t.remove}
                          aria-label={t.remove}
                          className="grid place-items-center w-7 h-7 rounded-lg border border-line bg-paper text-danger hover:border-danger"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <input
                      value={item.url}
                      maxLength={500}
                      onChange={(e) => updateLink(idx, { url: e.target.value })}
                      placeholder={item.platform === 'whatsapp' ? t.waPh : t.urlPh}
                      className="field"
                    />
                  </div>
                ))}
              </section>

              <button type="submit" disabled={saving} className="btn-primary w-full">
                {saving ? t.saving : t.save}
              </button>
            </form>

            {/* preview + sharing */}
            <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-6">
              <div>
                <p className="mb-3 text-sm font-medium">{t.preview}</p>
                <div className="max-w-sm mx-auto rounded-[2.2rem] border border-line p-2 bg-paper shadow-[0_30px_60px_-35px_rgba(0,0,0,0.5)]">
                  <PersonalCardView
                    key={themeVariant}
                    embedded
                    preview
                    lang={lang}
                    profile={previewProfile}
                    links={previewLinks}
                  />
                </div>
              </div>

              {profileId && slugify(slug) && (
                <section className="panel space-y-4 max-w-sm mx-auto">
                  <h2 className="text-lg font-semibold tracking-tight">{t.qr}</h2>
                  <div ref={qrRef} className="inline-block bg-white p-3 rounded-2xl border border-line">
                    <QRCodeCanvas value={cardUrl} size={160} marginSize={2} />
                  </div>
                  <p className="font-mono text-xs text-mute break-all">{cardUrl}</p>
                  <p className="text-xs text-mute">{t.qrHint}</p>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={downloadQr} className="btn-ghost">
                      <Download className="w-3.5 h-3.5" />
                      <span>{t.downloadQr}</span>
                    </button>
                    <button type="button" onClick={copyLink} className="btn-ghost">
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.copy}</span>
                    </button>
                    <a href={cardUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{t.open}</span>
                    </a>
                  </div>
                </section>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
