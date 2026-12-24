import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const STATUSES = ['new', 'contacted', 'paid', 'delivered', 'cancelled']
const toLines = (arr) => (arr || []).join('\n')
const fromLines = (text) => text.split('\n').map((l) => l.trim()).filter(Boolean)

const FIELD_LABELS = [
  ['phone', 'Phone'],
  ['email', 'Email'],
  ['business_name', 'Business'],
  ['city', 'City'],
  ['address', 'Address'],
  ['google_link', 'Google Maps link'],
  ['instagram', 'Instagram'],
  ['venue_whatsapp', 'Venue WhatsApp'],
  ['role_title', 'Role'],
  ['main_link', 'Main link'],
  ['wanted_slug', 'Wanted card link'],
  ['message', 'Message'],
]

function Summary({ title, hint, badge }) {
  return (
    <summary className="cursor-pointer list-none flex items-center justify-between gap-4">
      <span>
        <span className="text-lg font-semibold tracking-tight">{title}</span>
        {hint && <span className="block text-sm text-mute mt-0.5">{hint}</span>}
      </span>
      <span className="flex items-center gap-3">
        {badge > 0 && <span className="rounded-full bg-gold text-ink text-xs font-semibold px-2.5 py-0.5">{badge} new</span>}
        <span className="grid place-items-center w-7 h-7 rounded-full border border-line text-lg leading-none">+</span>
      </span>
    </summary>
  )
}

function PackRow({ pack, notify, reload }) {
  const [f, setF] = useState({
    name: pack.name,
    price: pack.price,
    cards_count: pack.cards_count,
    sort_order: pack.sort_order,
    highlight: pack.highlight,
    active: pack.active,
    for_who_fr: pack.for_who_fr,
    for_who_en: pack.for_who_en,
    features_fr: toLines(pack.features_fr),
    features_en: toLines(pack.features_en),
  })
  const set = (k, v) => setF((prev) => ({ ...prev, [k]: v }))

  const save = async () => {
    const { error } = await supabase
      .from('site_packs')
      .update({
        name: f.name.trim(),
        price: Number(f.price) || 0,
        cards_count: Number(f.cards_count) || 0,
        sort_order: Number(f.sort_order) || 0,
        highlight: f.highlight,
        active: f.active,
        for_who_fr: f.for_who_fr,
        for_who_en: f.for_who_en,
        features_fr: fromLines(f.features_fr),
        features_en: fromLines(f.features_en),
      })
      .eq('id', pack.id)
    if (error) notify('error', `Could not save: ${error.message}`)
    else notify('success', `${f.name} saved`)
    reload()
  }

  const remove = async () => {
    if (!window.confirm(`Delete the pack "${pack.name}"?`)) return
    const { error } = await supabase.from('site_packs').delete().eq('id', pack.id)
    if (error) notify('error', error.message)
    reload()
  }

  return (
    <div className="rounded-2xl border border-line p-4 space-y-3">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <label className="block md:col-span-2">
          <span className="mb-1 block text-xs text-mute">Name</span>
          <input value={f.name} onChange={(e) => set('name', e.target.value)} className="field" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-mute">Price (TND)</span>
          <input type="number" min="0" step="1" value={f.price} onChange={(e) => set('price', e.target.value)} className="field" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-mute">Cards</span>
          <input type="number" min="0" value={f.cards_count} onChange={(e) => set('cards_count', e.target.value)} className="field" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-mute">Order</span>
          <input type="number" value={f.sort_order} onChange={(e) => set('sort_order', e.target.value)} className="field" />
        </label>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        <label className="block">
          <span className="mb-1 block text-xs text-mute">For whom (French)</span>
          <input value={f.for_who_fr} onChange={(e) => set('for_who_fr', e.target.value)} className="field" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-mute">For whom (English)</span>
          <input value={f.for_who_en} onChange={(e) => set('for_who_en', e.target.value)} className="field" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-mute">Description, one line per point (French)</span>
          <textarea rows={4} value={f.features_fr} onChange={(e) => set('features_fr', e.target.value)} className="field resize-none" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-mute">Description, one line per point (English)</span>
          <textarea rows={4} value={f.features_en} onChange={(e) => set('features_en', e.target.value)} className="field resize-none" />
        </label>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-5 text-sm">
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={f.active} onChange={(e) => set('active', e.target.checked)} className="accent-black" />
            Shown on the website
          </label>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={f.highlight} onChange={(e) => set('highlight', e.target.checked)} className="accent-black" />
            Highlighted
          </label>
        </div>
        <div className="flex gap-2">
          <button onClick={remove} className="link-danger">Delete</button>
          <button onClick={save} className="btn-primary">Save</button>
        </div>
      </div>
    </div>
  )
}

export default function AdminSite({ notify, onCreateHolder }) {
  const [orders, setOrders] = useState([])
  const [packs, setPacks] = useState([])
  const [whatsapp, setWhatsapp] = useState('')
  const [filter, setFilter] = useState('all')

  const load = async () => {
    const [o, p, s] = await Promise.all([
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('site_packs').select('*').order('sort_order'),
      supabase.from('site_settings').select('key, value'),
    ])
    setOrders(o.data || [])
    setPacks(p.data || [])
    setWhatsapp(s.data?.find((r) => r.key === 'order_whatsapp')?.value || '')
  }
  useEffect(() => {
    load()
  }, [])

  const newCount = orders.filter((o) => o.status === 'new').length
  const shown = orders.filter((o) => filter === 'all' || o.status === filter)

  const setStatus = async (id, status) => {
    const { error } = await supabase.from('orders').update({ status }).eq('id', id)
    if (error) notify('error', error.message)
    load()
  }
  const saveNote = async (id, admin_note) => {
    const { error } = await supabase.from('orders').update({ admin_note }).eq('id', id)
    if (error) notify('error', error.message)
  }
  const removeOrder = async (o) => {
    if (!window.confirm(`Delete order ${o.reference}?`)) return
    const { error } = await supabase.from('orders').delete().eq('id', o.id)
    if (error) notify('error', error.message)
    load()
  }
  const addPack = async (kind) => {
    const { error } = await supabase.from('site_packs').insert({
      kind,
      name: 'New pack',
      price: 0,
      cards_count: 1,
      active: false,
      sort_order: packs.filter((p) => p.kind === kind).length + 1,
    })
    if (error) notify('error', error.message)
    load()
  }
  const saveWhatsapp = async () => {
    const { error } = await supabase
      .from('site_settings')
      .upsert({ key: 'order_whatsapp', value: whatsapp.replace(/\D/g, '') })
    if (error) notify('error', error.message)
    else notify('success', 'Order number saved')
    load()
  }

  return (
    <div className="space-y-6">
      {/* Orders */}
      <details className="panel group" open={newCount > 0}>
        <Summary title="Orders" hint="Requests sent from the website form" badge={newCount} />
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {['all', ...STATUSES].map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                  filter === s ? 'bg-ink text-paper' : 'border border-line hover:border-ink'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          {shown.length === 0 && <p className="text-sm text-mute">No orders here yet.</p>}
          {shown.map((o) => (
            <details key={o.id} className="rounded-2xl border border-line p-4">
              <summary className="cursor-pointer list-none flex flex-wrap items-center justify-between gap-3">
                <span className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-xs text-mute">{o.reference}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${o.kind === 'business' ? 'bg-ink text-paper' : 'bg-gold text-ink'}`}>
                    {o.kind === 'business' ? 'Business' : 'Personal'}
                  </span>
                  <span className="font-medium">{o.customer_name}</span>
                  <span className="text-sm text-mute">
                    {o.pack_name} {o.price_text}
                  </span>
                </span>
                <span className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
                  <span className="text-xs text-mute">{new Date(o.created_at).toLocaleDateString()}</span>
                  <select value={o.status} onChange={(e) => setStatus(o.id, e.target.value)} className="field-sm capitalize">
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </span>
              </summary>
              <div className="mt-4 space-y-3 text-sm">
                <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
                  {FIELD_LABELS.filter(([k]) => o[k]).map(([k, label]) => (
                    <div key={k} className={k === 'message' ? 'sm:col-span-2' : ''}>
                      <dt className="text-xs text-mute">{label}</dt>
                      <dd className="break-words">{o[k]}</dd>
                    </div>
                  ))}
                </dl>
                <textarea
                  rows={2}
                  defaultValue={o.admin_note}
                  onBlur={(e) => e.target.value !== o.admin_note && saveNote(o.id, e.target.value)}
                  placeholder="Private note for you"
                  className="field resize-none"
                />
                <div className="flex flex-wrap gap-3">
                  {o.phone && (
                    <a href={`https://wa.me/${o.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="link-action">
                      WhatsApp the customer
                    </a>
                  )}
                  {o.kind === 'personal' && o.email && (
                    <button onClick={() => onCreateHolder({ name: o.customer_name, email: o.email })} className="link-action">
                      Create the holder account
                    </button>
                  )}
                  <button onClick={() => removeOrder(o)} className="link-danger">Delete</button>
                </div>
              </div>
            </details>
          ))}
        </div>
      </details>

      {/* Packs and prices */}
      <details className="panel group">
        <Summary title="Packs and prices" hint="What the pricing section of the website shows" />
        <div className="mt-5 space-y-8">
          {['business', 'personal'].map((kind) => (
            <div key={kind} className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold tracking-tight">{kind === 'business' ? 'Business packs' : 'Personal card packs'}</h3>
                <button onClick={() => addPack(kind)} className="btn-ghost">Add a pack</button>
              </div>
              {packs.filter((p) => p.kind === kind).map((p) => (
                <PackRow key={p.id + p.updated_at} pack={p} notify={notify} reload={load} />
              ))}
            </div>
          ))}
          <p className="text-xs text-mute">A pack only appears on the website when "Shown on the website" is ticked.</p>
        </div>
      </details>

      {/* Settings */}
      <details className="panel group">
        <Summary title="Website settings" hint="Where orders are sent" />
        <div className="mt-5 flex flex-wrap items-end gap-3">
          <label className="block">
            <span className="mb-1 block text-xs text-mute">WhatsApp number that receives orders (with country code)</span>
            <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="21612345678" className="field" />
          </label>
          <button onClick={saveWhatsapp} className="btn-primary">Save</button>
        </div>
      </details>
    </div>
  )
}
