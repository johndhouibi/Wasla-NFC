import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, ExternalLink, LogOut, QrCode, Pencil, Copy, X, Download, Trash2 } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { supabase } from '../lib/supabase';
import { slugify } from '../lib/personal.js';
import AdminSite from '../components/AdminSite.jsx';
import { AuthShell, Brand, ArcBg, Kpi } from '../components/DashShell.jsx';

const EMPTY_BIZ = {
  name: '',
  tagline: 'Merci de votre visite ! Comment était votre expérience ?',
  city: 'Sfax',
  accent_color: '#D97706',
  google_place_id: '',
  instagram_handle: '',
  whatsapp_number: '216',
  owner_email: '',
};

const SWATCHES = ['#D97706', '#000000', '#9a3412', '#166534', '#1d4ed8'];

const summarize = (list) => {
  const count = (type) => list.filter((e) => e.event_type === type).length;
  const taps = count('page_view');
  const google = count('google_click');
  return {
    taps,
    google,
    instagram: count('instagram_click'),
    whatsapp: count('whatsapp_click'),
    notes: list.filter((e) => e.event_type === 'private_feedback' && e.feedback_message).length,
    rate: taps ? Math.round((google / taps) * 100) : 0,
  };
};

function Field({ label, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-xs text-mute">{label}</span>
      {children}
    </label>
  );
}

const randomPassword = () => {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
};

// the admin-only function that creates holder accounts (public sign-up stays off)
async function callHolderFn(body) {
  const { data, error } = await supabase.functions.invoke('manage-holder', { body });
  if (error) {
    let message = error.message;
    try {
      const detail = await error.context.json();
      if (detail?.error) message = detail.error;
    } catch {
      /* keep the generic message */
    }
    throw new Error(message);
  }
  if (data?.error) throw new Error(data.error);
  return data;
}

export default function AdminDashboard() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [businesses, setBusinesses] = useState([]);
  const [cards, setCards] = useState([]);
  const [events, setEvents] = useState([]);

  const [bizFilter, setBizFilter] = useState('all');
  const [range, setRange] = useState('30');

  const [form, setForm] = useState(EMPTY_BIZ);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [newCardLabel, setNewCardLabel] = useState('');
  const [qrCard, setQrCard] = useState(null);
  const [assignCardId, setAssignCardId] = useState('');
  const [notice, setNotice] = useState(null);
  const [owners, setOwners] = useState([]);
  const [holders, setHolders] = useState({});
  const [personal, setPersonal] = useState([]);
  const [personalLinkCounts, setPersonalLinkCounts] = useState({});
  const [registerFilter, setRegisterFilter] = useState('all');
  const [holderForm, setHolderForm] = useState({ name: '', email: '', password: '' });
  const [holderBusy, setHolderBusy] = useState(false);
  const [createdHolder, setCreatedHolder] = useState(null);

  const formRef = useRef(null);
  const qrRef = useRef(null);

  const notify = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const loadDashboardData = async () => {
    const [biz, crd, evt, own, hol, pers, plinks] = await Promise.all([
      supabase.from('businesses').select('*').order('created_at', { ascending: false }),
      supabase.from('cards').select('*, businesses(name)').order('card_code', { ascending: true }),
      supabase.from('analytics_events').select('*').order('created_at', { ascending: false }).limit(5000),
      supabase.from('business_owners').select('*'),
      supabase.from('card_holders').select('card_id, holder_name'),
      supabase.from('personal_profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('personal_links').select('profile_id, is_active'),
    ]);
    const firstError = biz.error || crd.error || evt.error;
    if (firstError) notify('error', `Could not load data: ${firstError.message}`);
    setBusinesses(biz.data || []);
    setCards(crd.data || []);
    setEvents(evt.data || []);
    // owner tables only exist after supabase_owner_update.sql has been run
    setOwners(own.data || []);
    setHolders(
      Object.fromEntries((hol.data || []).filter((r) => r.holder_name).map((r) => [String(r.card_id), r.holder_name]))
    );
    // personal card tables only exist after supabase_personal.sql has been run
    setPersonal(pers.data || []);
    const counts = {};
    (plinks.data || []).forEach((l) => {
      if (l.is_active) counts[l.profile_id] = (counts[l.profile_id] || 0) + 1;
    });
    setPersonalLinkCounts(counts);
  };

  useEffect(() => {
    if (session) loadDashboardData();
  }, [session]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthError(error.message);
  };

  // ---------- derived data ----------
  const bizNameById = useMemo(() => Object.fromEntries(businesses.map((b) => [b.id, b.name])), [businesses]);
  const cardCodeById = useMemo(() => Object.fromEntries(cards.map((c) => [c.id, c.card_code])), [cards]);

  const rangeEvents = useMemo(() => {
    if (range === 'all') return events;
    const since = Date.now() - Number(range) * 86400000;
    return events.filter((e) => new Date(e.created_at).getTime() >= since);
  }, [events, range]);

  const scoped = useMemo(
    () => (bizFilter === 'all' ? rangeEvents : rangeEvents.filter((e) => e.business_id === bizFilter)),
    [rangeEvents, bizFilter]
  );

  const totals = summarize(scoped);
  // The admin only reads the private messages of his own card A001.
  // (The database enforces this too: see supabase_lockdown.sql.)
  const a001 = cards.find((c) => c.card_code === 'A001');
  const privateNotes = rangeEvents.filter(
    (e) => e.event_type === 'private_feedback' && e.feedback_message && a001 && String(e.card_id) === String(a001.id)
  );

  const perBusiness = businesses.map((b) => ({
    biz: b,
    stats: summarize(rangeEvents.filter((e) => e.business_id === b.id)),
  }));

  const tapUrl = (code) => `${window.location.origin}/t/${code}`;
  const personalUrl = (slug) => `${window.location.origin}/p/${slug}`;

  // the QR popup works for a venue card ({ card_code }) or any link ({ url, title, filename })
  const qrUrl = qrCard ? qrCard.url || tapUrl(qrCard.card_code) : '';
  const qrTitle = qrCard ? qrCard.title || `Card ${qrCard.card_code}` : '';

  const ownerEmailFor = (bizId) =>
    owners.find((o) => String(o.business_id) === String(bizId))?.email || '';

  const nextCardCode = () => {
    const nums = cards
      .map((c) => parseInt((c.card_code || '').replace(/\D/g, ''), 10))
      .filter((n) => Number.isFinite(n));
    const n = (nums.length ? Math.max(...nums) : 0) + 1;
    return `A${String(n).padStart(3, '0')}`;
  };

  // ---------- actions ----------
  const startEdit = (biz) => {
    setEditingId(biz.id);
    setForm({
      name: biz.name || '',
      tagline: biz.tagline || '',
      city: biz.city || '',
      accent_color: biz.accent_color || '#D97706',
      google_place_id: biz.google_place_id || '',
      instagram_handle: biz.instagram_handle || '',
      whatsapp_number: biz.whatsapp_number || '',
      owner_email: ownerEmailFor(biz.id),
    });
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_BIZ);
    setAssignCardId('');
  };

  const handleSaveBusiness = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      tagline: form.tagline.trim(),
      city: form.city.trim(),
      accent_color: form.accent_color,
      google_place_id: form.google_place_id.trim(),
      instagram_handle: form.instagram_handle.trim().replace(/^@/, ''),
      whatsapp_number: form.whatsapp_number.replace(/\D/g, ''),
    };

    let error;
    let savedId = editingId;
    if (editingId) {
      ({ error } = await supabase.from('businesses').update(payload).eq('id', editingId));
    } else {
      const slug = payload.name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const res = await supabase.from('businesses').insert({ ...payload, slug }).select('id').single();
      error = res.error;
      savedId = res.data?.id;
      if (!error && assignCardId && savedId) {
        const assign = await supabase.from('cards').update({ business_id: savedId }).eq('id', assignCardId);
        if (assign.error) notify('error', `Client saved, but card assignment failed: ${assign.error.message}`);
      }
    }

    // keep the owner login email in sync (one owner per client for now)
    if (!error && savedId) {
      const email = form.owner_email.trim().toLowerCase();
      const current = owners.filter((o) => String(o.business_id) === String(savedId));
      const unchanged = current.length === 1 && current[0].email.toLowerCase() === email;
      if (!unchanged) {
        let ownerError = null;
        if (current.length) {
          ownerError = (await supabase.from('business_owners').delete().eq('business_id', String(savedId))).error;
        }
        if (!ownerError && email) {
          ownerError = (await supabase.from('business_owners').insert({ business_id: String(savedId), email })).error;
        }
        if (ownerError) {
          notify('error', `Client saved, but the owner email failed: ${ownerError.message}`);
        }
      }
    }
    setSaving(false);

    if (error) {
      notify('error', `Save failed: ${error.message}`);
      return;
    }
    notify('success', editingId ? 'Client updated' : 'Client created');
    cancelEdit();
    loadDashboardData();
  };

  const handleDeleteBusiness = async (biz) => {
    if (!window.confirm(`Delete "${biz.name}"? Its cards will become unassigned.`)) return;
    await supabase.from('cards').update({ business_id: null }).eq('business_id', biz.id);
    await supabase.from('business_owners').delete().eq('business_id', String(biz.id));
    const { error } = await supabase.from('businesses').delete().eq('id', biz.id);
    if (error) notify('error', `Could not delete client: ${error.message}`);
    else notify('success', `${biz.name} deleted`);
    if (bizFilter === biz.id) setBizFilter('all');
    loadDashboardData();
  };

  const handleAssignCard = async (cardId, businessId) => {
    const { error } = await supabase
      .from('cards')
      .update({ business_id: businessId || null })
      .eq('id', cardId);
    if (error) notify('error', `Could not assign card: ${error.message}`);
    else notify('success', 'Card assignment saved');
    loadDashboardData();
  };

  const handleSetCardType = async (card, type) => {
    if ((card.card_type || 'business') === type) return;
    if (
      (card.business_id || card.personal_profile_id) &&
      !window.confirm(`Switch ${card.card_code} to a ${type} card? Its current assignment will be cleared.`)
    ) {
      return;
    }
    const { error } = await supabase
      .from('cards')
      .update({ card_type: type, business_id: null, personal_profile_id: null })
      .eq('id', card.id);
    if (error) notify('error', `Could not change the card type: ${error.message}`);
    else notify('success', `${card.card_code} is now a ${type} card`);
    loadDashboardData();
  };

  const handleAssignPersonal = async (cardId, profileId) => {
    const { error } = await supabase
      .from('cards')
      .update({ personal_profile_id: profileId || null })
      .eq('id', cardId);
    if (error) notify('error', `Could not assign card: ${error.message}`);
    else notify('success', 'Card assignment saved');
    loadDashboardData();
  };

  const generatePassword = () => setHolderForm((f) => ({ ...f, password: randomPassword() }));

  const handleCreateHolder = async (e) => {
    e.preventDefault();
    const name = holderForm.name.trim();
    const email = holderForm.email.trim().toLowerCase();
    if (!name || !email || holderForm.password.length < 8) {
      notify('error', 'Name, email and a password of at least 8 characters are required');
      return;
    }
    setHolderBusy(true);
    try {
      const created = await callHolderFn({ action: 'create', name, email, password: holderForm.password });
      const userId = created.user_id;

      let slug = slugify(name) || 'card';
      let res = await supabase
        .from('personal_profiles')
        .insert({ user_id: userId, account_email: email, slug, full_name: name })
        .select('id')
        .single();
      if (res.error && res.error.code === '23505') {
        slug = `${slug}-${Math.floor(100 + Math.random() * 900)}`.slice(0, 40);
        res = await supabase
          .from('personal_profiles')
          .insert({ user_id: userId, account_email: email, slug, full_name: name })
          .select('id')
          .single();
      }
      if (res.error) throw res.error;

      setCreatedHolder({ name, email, password: holderForm.password, slug, confirmed: true });
      setHolderForm({ name: '', email: '', password: '' });
      notify('success', 'Personal holder created');
      loadDashboardData();
    } catch (err) {
      notify('error', err.message || 'Could not create the holder');
    } finally {
      setHolderBusy(false);
    }
  };

  const handleResetHolder = async (holder) => {
    if (!holder.user_id) return;
    if (!window.confirm(`Reset the password of ${holder.full_name}? A new one will be shown once.`)) return;
    const password = randomPassword();
    try {
      await callHolderFn({ action: 'reset', user_id: holder.user_id, password });
      setCreatedHolder({
        name: holder.full_name,
        email: holder.account_email,
        password,
        slug: holder.slug,
        confirmed: true,
      });
      notify('success', 'Password reset');
    } catch (err) {
      notify('error', err.message || 'Could not reset the password');
    }
  };

  const prefillHolder = ({ name, email }) => {
    setHolderForm({ name, email, password: randomPassword() });
    document.getElementById('holder-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleAddCard = async () => {
    const code = nextCardCode();
    const { error } = await supabase
      .from('cards')
      .insert({ card_code: code, label: newCardLabel.trim() || 'New card' });
    if (error) {
      notify('error', `Could not add card: ${error.message}`);
      return;
    }
    setNewCardLabel('');
    notify('success', `Card ${code} added`);
    loadDashboardData();
  };

  const handleDeleteCard = async (card) => {
    if (!window.confirm(`Delete card ${card.card_code}? Its link will stop working.`)) return;
    const holder = card.personal_profile_id ? personal.find((pr) => pr.id === card.personal_profile_id) : null;
    const { error } = await supabase.from('cards').delete().eq('id', card.id);
    if (error) {
      notify('error', `Could not delete card: ${error.message}`);
      loadDashboardData();
      return;
    }
    if (holder && window.confirm(`Also delete ${holder.full_name}'s account, card page and photo?`)) {
      try {
        await deleteHolderAccount(holder);
      } catch (err) {
        notify('error', err.message || 'Card deleted, but the holder account could not be removed');
        loadDashboardData();
        return;
      }
    }
    notify('success', `Card ${card.card_code} deleted`);
    loadDashboardData();
  };

  const copyLink = async (code) => {
    try {
      await navigator.clipboard.writeText(tapUrl(code));
      notify('success', 'Link copied');
    } catch {
      notify('error', 'Could not copy, select the link manually');
    }
  };

  const copyUrl = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      notify('success', 'Link copied');
    } catch {
      notify('error', 'Could not copy, select the link manually');
    }
  };

  // removes the login, the card page, the links and the photos of a personal holder
  const deleteHolderAccount = async (holder) => {
    if (holder.user_id) await callHolderFn({ action: 'delete', user_id: holder.user_id });
    else await supabase.from('personal_profiles').delete().eq('id', holder.id);
  };

  const handleDeletePersonal = async (person) => {
    if (
      !window.confirm(
        `Delete ${person.full_name} completely? Their login, card page and photo are removed for good.`
      )
    ) {
      return;
    }
    try {
      await deleteHolderAccount(person);
      notify('success', 'Holder deleted');
    } catch (err) {
      notify('error', err.message || 'Could not delete the holder');
    }
    loadDashboardData();
  };

  const downloadQr = () => {
    const canvas = qrRef.current?.querySelector('canvas');
    if (!canvas || !qrCard) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `qr-${qrCard.filename || qrCard.card_code}.png`;
    a.click();
  };

  // ---------- auth screens ----------
  if (authLoading) {
    return <div className="min-h-screen bg-page text-mute flex items-center justify-center text-sm">Loading...</div>;
  }

  if (!session) {
    return (
      <AuthShell>
        <form onSubmit={handleLogin} className="panel space-y-5 text-ink">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Operator sign in</h1>
            <p className="text-sm text-mute mt-1">Manage your clients, cards and results.</p>
          </div>
          {authError && <p className="text-sm text-danger">{authError}</p>}
          <Field label="Email">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
              autoComplete="email"
            />
          </Field>
          <Field label="Password">
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field"
              autoComplete="current-password"
            />
          </Field>
          <button type="submit" className="w-full inline-flex items-center justify-center rounded-full bg-gold text-ink px-5 py-2.5 text-sm font-semibold transition hover:-translate-y-px hover:shadow-[0_12px_28px_-12px_rgba(245,196,0,0.7)]">
            Sign in
          </button>
        </form>
      </AuthShell>
    );
  }

  // ---------- card register: every card issued, and who or what it is for ----------
  const tapsByCard = {};
  rangeEvents.forEach((e) => {
    if (e.event_type === 'page_view') tapsByCard[String(e.card_id)] = (tapsByCard[String(e.card_id)] || 0) + 1;
  });

  const profileById = Object.fromEntries(personal.map((pr) => [pr.id, pr]));
  const linkedProfileIds = new Set(
    cards.filter((c) => c.card_type === 'personal' && c.personal_profile_id).map((c) => c.personal_profile_id)
  );

  const registerRows = [
    ...cards.map((c) => {
      if (c.card_type === 'personal') {
        const pr = c.personal_profile_id ? profileById[c.personal_profile_id] : null;
        return {
          key: `c-${c.id}`,
          type: 'personal',
          title: c.card_code,
          assignedTo: pr ? pr.full_name : null,
          detail: [c.label, pr?.role_title, pr?.account_email].filter(Boolean).join(', '),
          links: pr ? personalLinkCounts[pr.id] || 0 : 0,
          free: !pr,
          url: tapUrl(c.card_code),
          qr: { card_code: c.card_code },
          profile: null,
          holder: pr,
        };
      }
      const assigned = c.business_id ? bizNameById[c.business_id] || c.businesses?.name || 'Unknown client' : null;
      return {
        key: `v-${c.id}`,
        type: 'venue',
        title: c.card_code,
        assignedTo: assigned,
        detail: [c.label, holders[String(c.id)]].filter(Boolean).join(', '),
        taps: tapsByCard[String(c.id)] || 0,
        free: !c.business_id,
        url: tapUrl(c.card_code),
        qr: { card_code: c.card_code },
        profile: null,
      };
    }),
    ...personal
      .filter((pr) => !linkedProfileIds.has(pr.id))
      .map((pr) => ({
        key: `p-${pr.id}`,
        type: 'personal',
        title: `/p/${pr.slug}`,
        assignedTo: pr.full_name,
        detail: [pr.role_title, pr.account_email].filter(Boolean).join(', '),
        links: personalLinkCounts[pr.id] || 0,
        free: false,
        url: personalUrl(pr.slug),
        qr: { url: personalUrl(pr.slug), title: pr.full_name, filename: pr.slug },
        profile: pr,
        holder: pr,
      })),
  ];

  const venueCount = cards.filter((c) => c.card_type !== 'personal').length;
  const assignedVenueCount = cards.filter((c) => c.card_type !== 'personal' && c.business_id).length;
  const personalCardCount =
    cards.filter((c) => c.card_type === 'personal').length +
    personal.filter((pr) => !linkedProfileIds.has(pr.id)).length;
  const freeCount = cards.filter((c) => (c.card_type === 'personal' ? !c.personal_profile_id : !c.business_id)).length;
  const shownRows = registerRows.filter((r) =>
    registerFilter === 'all' ? true : registerFilter === 'free' ? r.free : r.type === registerFilter
  );

  // ---------- dashboard ----------
  const kpis = [
    { label: 'Card taps', value: totals.taps },
    { label: 'Google review clicks', value: totals.google },
    { label: 'Instagram clicks', value: totals.instagram },
    { label: 'WhatsApp clicks', value: totals.whatsapp },
  ];

  return (
    <div className="min-h-screen bg-page text-ink">
      <div className="card-stage text-paper relative overflow-hidden">
        <ArcBg />
        <div className="relative z-10 max-w-6xl mx-auto px-5 md:px-10 pt-8 pb-12 space-y-10">
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-4">
              <Brand />
              <div>
                <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">Control panel</h1>
                <p className="text-sm text-paper/60 mt-1">Manage clients, cards and monitor taps</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select value={bizFilter} onChange={(e) => setBizFilter(e.target.value)} className="field-sm">
                <option value="all">All clients</option>
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <select value={range} onChange={(e) => setRange(e.target.value)} className="field-sm">
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="all">All time</option>
              </select>
              <button onClick={loadDashboardData} className="btn-ghost">
                Refresh
              </button>
              <button onClick={() => supabase.auth.signOut()} className="btn-ghost">
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign out</span>
              </button>
            </div>
          </header>

          <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {kpis.map((k, i) => (
              <Kpi key={k.label} index={i} label={k.label} value={k.value} />
            ))}
            <div className="col-span-2 lg:col-span-1">
              <Kpi gold index={4} label="Review conversion" value={`${totals.rate}%`} sub="of taps opened Google" />
            </div>
          </section>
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

      <div className="max-w-6xl mx-auto px-5 md:px-10 py-10 space-y-8">
        {/* Results by client */}
        <section className="panel space-y-4">
          <h2 className="text-lg font-semibold tracking-tight">Results by client</h2>
          {perBusiness.length === 0 ? (
            <p className="text-sm text-mute">No clients yet. Add your first one with the form below.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line">
                    <th className="th">Client</th>
                    <th className="th">Taps</th>
                    <th className="th">Google</th>
                    <th className="th">Conversion</th>
                    <th className="th">Instagram</th>
                    <th className="th">WhatsApp</th>
                    <th className="th"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {perBusiness.map(({ biz, stats }) => (
                    <tr key={biz.id} className="hover:bg-soft">
                      <td className="py-3 pr-4">
                        <span
                          className="inline-block w-2.5 h-2.5 rounded-full mr-2 align-middle border border-line"
                          style={{ backgroundColor: biz.accent_color || '#000' }}
                        />
                        <span className="font-medium align-middle">{biz.name}</span>
                        <span className="block text-xs text-mute mt-0.5">
                          {ownerEmailFor(biz.id) || 'No owner login yet'}
                        </span>
                      </td>
                      <td className="py-3 pr-4 tabular-nums">{stats.taps}</td>
                      <td className="py-3 pr-4 tabular-nums">{stats.google}</td>
                      <td className="py-3 pr-4 tabular-nums">{stats.rate}%</td>
                      <td className="py-3 pr-4 tabular-nums">{stats.instagram}</td>
                      <td className="py-3 pr-4 tabular-nums">{stats.whatsapp}</td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <button onClick={() => startEdit(biz)} className="link-action">
                          <Pencil className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button onClick={() => handleDeleteBusiness(biz)} className="link-danger ml-4">
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <AdminSite notify={notify} onCreateHolder={prefillHolder} />

        {/* Card register */}
        <section className="panel space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Card register</h2>
              <p className="text-sm text-mute mt-1">Every card you issued, and who or what it is for.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                ['all', 'All'],
                ['venue', 'Business cards'],
                ['personal', 'Personal cards'],
                ['free', 'Free'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setRegisterFilter(key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    registerFilter === key ? 'bg-ink text-paper' : 'border border-line hover:border-ink'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              ['Business cards', venueCount],
              ['Assigned to a business', assignedVenueCount],
              ['Free cards', freeCount],
              ['Personal cards', personalCardCount],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-line p-4">
                <p className="text-xs text-mute">{label}</p>
                <p className="text-2xl font-semibold tracking-tight tabular-nums mt-1">{value}</p>
              </div>
            ))}
          </div>

          {shownRows.length === 0 ? (
            <p className="text-sm text-mute">Nothing to show here yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line">
                    <th className="th">Type</th>
                    <th className="th">Card</th>
                    <th className="th">Assigned to</th>
                    <th className="th">Details</th>
                    <th className="th">Activity</th>
                    <th className="th"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {shownRows.map((r) => (
                    <tr key={r.key} className="hover:bg-soft">
                      <td className="py-3 pr-4">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            r.type === 'venue' ? 'bg-ink text-paper' : 'bg-gold text-ink'
                          }`}
                        >
                          {r.type === 'venue' ? 'Business' : 'Personal'}
                        </span>
                      </td>
                      <td className="py-3 pr-4 font-mono font-medium">{r.title}</td>
                      <td className="py-3 pr-4">
                        {r.assignedTo ? (
                          <span className="font-medium">{r.assignedTo}</span>
                        ) : (
                          <span className="text-mute">Free</span>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-mute">{r.detail || '-'}</td>
                      <td className="py-3 pr-4 text-mute whitespace-nowrap">
                        {r.type === 'venue' ? `${r.taps} taps` : `${r.links} links`}
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <a href={r.url} target="_blank" rel="noopener noreferrer" className="link-action">
                          <ExternalLink className="w-3 h-3" />
                          <span>Open</span>
                        </a>
                        <button onClick={() => copyUrl(r.url)} className="link-action ml-3">
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </button>
                        <button onClick={() => setQrCard(r.qr)} className="link-action ml-3">
                          <QrCode className="w-3 h-3" />
                          <span>QR</span>
                        </button>
                        {r.holder?.user_id && (
                          <button onClick={() => handleResetHolder(r.holder)} className="link-action ml-3">
                            <span>Reset password</span>
                          </button>
                        )}
                        {r.holder && (
                          <button onClick={() => handleDeletePersonal(r.holder)} className="link-danger ml-3">
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <form id="holder-form" onSubmit={handleCreateHolder} className="rounded-2xl border border-line p-4 space-y-3">
            <h3 className="font-semibold tracking-tight">New personal holder</h3>
            <div className="grid md:grid-cols-3 gap-3">
              <input
                required
                placeholder="Full name"
                value={holderForm.name}
                onChange={(e) => setHolderForm({ ...holderForm, name: e.target.value })}
                className="field"
              />
              <input
                required
                type="email"
                placeholder="Email"
                value={holderForm.email}
                onChange={(e) => setHolderForm({ ...holderForm, email: e.target.value })}
                className="field"
              />
              <div className="flex gap-2">
                <input
                  required
                  minLength={8}
                  placeholder="Password (8+)"
                  value={holderForm.password}
                  onChange={(e) => setHolderForm({ ...holderForm, password: e.target.value })}
                  className="field"
                />
                <button type="button" onClick={generatePassword} className="btn-ghost shrink-0">
                  Generate
                </button>
              </div>
            </div>
            <button type="submit" disabled={holderBusy} className="btn-primary">
              {holderBusy ? 'Creating...' : 'Create holder'}
            </button>
            {createdHolder && (
              <div className="rounded-xl bg-soft border border-line p-3 text-sm space-y-1">
                <p className="font-medium">Send this to {createdHolder.name}:</p>
                <p className="font-mono text-xs break-all">
                  {window.location.origin}/personal
                </p>
                <p className="font-mono text-xs">Email: {createdHolder.email}</p>
                <p className="font-mono text-xs">Password: {createdHolder.password}</p>
                <p className="font-mono text-xs break-all">Card: {personalUrl(createdHolder.slug)}</p>
                {!createdHolder.confirmed && (
                  <p className="text-xs text-danger">
                    Supabase is asking for email confirmation: turn "Confirm email" off, or he cannot sign in yet.
                  </p>
                )}
              </div>
            )}
            <p className="text-xs text-mute">
              The holder signs in at {window.location.origin}/personal to add his photo and links. Only you can create accounts. Link his card
              code to him in the Cards table below (type Personal).
            </p>
          </form>
        </section>

        <div className="grid lg:grid-cols-5 gap-6 items-start">
          {/* Cards */}
          <section className="panel space-y-4 lg:col-span-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Cards and QR codes</h2>
              <p className="text-sm text-mute mt-1">
                Each card or QR code has a fixed link. Assign it to another client any time, without reprinting or
                rewriting it.
              </p>
            </div>

            {cards.length === 0 ? (
              <p className="text-sm text-mute">No cards yet. Add card {nextCardCode()} below.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line">
                      <th className="th">Code</th>
                      <th className="th">Placement</th>
                      <th className="th">Held by</th>
                      <th className="th">Type</th>
                      <th className="th">Assigned to</th>
                      <th className="th"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {cards.map((card) => (
                      <tr key={card.id} className="hover:bg-soft">
                        <td className="py-3 pr-4 font-mono font-medium">{card.card_code}</td>
                        <td className="py-3 pr-4 text-mute">{card.label}</td>
                        <td className="py-3 pr-4 text-mute">{holders[String(card.id)] || '-'}</td>
                        <td className="py-3 pr-4">
                          <select
                            value={card.card_type || 'business'}
                            onChange={(e) => handleSetCardType(card, e.target.value)}
                            className="field-sm"
                          >
                            <option value="business">Business</option>
                            <option value="personal">Personal</option>
                          </select>
                        </td>
                        <td className="py-3 pr-4">
                          {card.card_type === 'personal' ? (
                            <select
                              value={card.personal_profile_id || ''}
                              onChange={(e) => handleAssignPersonal(card.id, e.target.value)}
                              className="field-sm"
                            >
                              <option value="">Unassigned</option>
                              {personal.map((pr) => (
                                <option key={pr.id} value={pr.id}>
                                  {pr.full_name}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <select
                              value={card.business_id || ''}
                              onChange={(e) => handleAssignCard(card.id, e.target.value)}
                              className="field-sm"
                            >
                              <option value="">Unassigned</option>
                              {businesses.map((b) => (
                                <option key={b.id} value={b.id}>
                                  {b.name}
                                </option>
                              ))}
                            </select>
                          )}
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          <a
                            href={`/t/${card.card_code}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="link-action"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Open</span>
                          </a>
                          <button onClick={() => copyLink(card.card_code)} className="link-action ml-3">
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </button>
                          <button onClick={() => setQrCard(card)} className="link-action ml-3">
                            <QrCode className="w-3 h-3" />
                            <span>QR</span>
                          </button>
                          <button onClick={() => handleDeleteCard(card)} className="link-danger ml-3">
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-line">
              <input
                placeholder="Placement (e.g. Cashier counter)"
                value={newCardLabel}
                onChange={(e) => setNewCardLabel(e.target.value)}
                className="field max-w-xs"
              />
              <button onClick={handleAddCard} className="btn-primary">
                <Plus className="w-4 h-4" />
                <span>Add card {nextCardCode()}</span>
              </button>
            </div>
          </section>

          {/* Client form + notes */}
          <div className="lg:col-span-2 space-y-6">
            <form ref={formRef} onSubmit={handleSaveBusiness} className="panel space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold tracking-tight">
                  {editingId ? 'Edit client' : 'Add a new client'}
                </h2>
                {editingId && (
                  <button type="button" onClick={cancelEdit} className="text-xs text-mute hover:text-ink">
                    Cancel
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Business name">
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="field"
                  />
                </Field>
                <Field label="City">
                  <input
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="field"
                  />
                </Field>
                <Field label="Welcome message" className="col-span-2">
                  <input
                    value={form.tagline}
                    onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                    className="field"
                  />
                </Field>
                <Field label="Google Place ID" className="col-span-2">
                  <input
                    required
                    value={form.google_place_id}
                    onChange={(e) => setForm({ ...form, google_place_id: e.target.value })}
                    className="field font-mono text-xs"
                    placeholder="ChIJ..."
                  />
                </Field>
                <Field label="Instagram (without @)">
                  <input
                    value={form.instagram_handle}
                    onChange={(e) => setForm({ ...form, instagram_handle: e.target.value })}
                    className="field"
                  />
                </Field>
                <Field label="WhatsApp number">
                  <input
                    value={form.whatsapp_number}
                    onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                    className="field"
                    placeholder="21622123456"
                  />
                </Field>
                <Field label="Owner login email (optional)" className="col-span-2">
                  <input
                    type="email"
                    value={form.owner_email}
                    onChange={(e) => setForm({ ...form, owner_email: e.target.value })}
                    className="field"
                    placeholder="owner@example.com"
                  />
                </Field>
              </div>

              <div>
                <span className="mb-1.5 block text-xs text-mute">Brand color</span>
                <div className="flex items-center gap-2.5">
                  {SWATCHES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-label={`Brand color ${c}`}
                      onClick={() => setForm({ ...form, accent_color: c })}
                      className={`w-7 h-7 rounded-full border border-line transition ${
                        form.accent_color.toLowerCase() === c ? 'ring-2 ring-ink ring-offset-2 ring-offset-paper' : ''
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                  <input
                    type="color"
                    value={form.accent_color}
                    onChange={(e) => setForm({ ...form, accent_color: e.target.value })}
                    className="w-7 h-7 p-0 bg-transparent border-0 cursor-pointer rounded-full"
                    aria-label="Custom brand color"
                  />
                </div>
              </div>

              {!editingId && (
                <Field label="Card for this client (optional)">
                  <select value={assignCardId} onChange={(e) => setAssignCardId(e.target.value)} className="field">
                    <option value="">No card yet</option>
                    {cards
                      .filter((c) => !c.business_id && c.card_type !== 'personal')
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.card_code} {c.label ? `(${c.label})` : ''}
                        </option>
                      ))}
                  </select>
                </Field>
              )}

              <p className="text-xs text-mute">
                Find the Place ID with{' '}
                <a
                  href="https://developers.google.com/maps/documentation/places/web-service/place-id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink underline underline-offset-4"
                >
                  Google's Place ID Finder
                </a>
                . Leave Instagram or WhatsApp empty to hide that button.
              </p>
              <p className="text-xs text-mute">
                Owner login: create the same email in Supabase under Authentication, then Users, with Auto Confirm on.
                Send the owner the address {window.location.origin}/owner with that email and password.
              </p>

              <button type="submit" disabled={saving} className="btn-primary w-full">
                {saving ? 'Saving...' : editingId ? 'Save changes' : 'Save client'}
              </button>
            </form>

            <section className="panel space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold tracking-tight">Private notes (card A001)</h2>
                <span className="text-xs font-semibold bg-ink text-paper rounded-full px-2.5 py-0.5 tabular-nums">
                  {privateNotes.length}
                </span>
              </div>
              {privateNotes.length === 0 ? (
                <p className="text-sm text-mute">No private notes on card A001 in this period. Your clients' messages stay private to their owners.</p>
              ) : (
                <div className="space-y-2.5">
                  {privateNotes.map((note) => (
                    <div key={note.id} className="rounded-2xl bg-soft border border-line p-4 text-sm">
                      <div className="flex items-center justify-between gap-3 text-xs text-mute mb-1.5">
                        <span className="font-medium text-ink">
                          {bizNameById[note.business_id] || 'Unknown client'}
                          {cardCodeById[note.card_id] && (
                            <span className="font-mono text-mute ml-2">{cardCodeById[note.card_id]}</span>
                          )}
                        </span>
                        <span>{new Date(note.created_at).toLocaleString()}</span>
                      </div>
                      <p>{note.feedback_message}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

      {/* QR modal */}
      {qrCard && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setQrCard(null)}
        >
          <div className="panel w-full max-w-sm space-y-4 text-center" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold tracking-tight">
                {qrTitle}
              </h3>
              <button onClick={() => setQrCard(null)} className="text-mute hover:text-ink" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div ref={qrRef} className="inline-block bg-white p-3 rounded-2xl border border-line">
              <QRCodeCanvas value={qrUrl} size={240} marginSize={2} />
            </div>
            <p className="font-mono text-xs text-mute break-all">{qrUrl}</p>
            <button onClick={downloadQr} className="btn-primary w-full">
              <Download className="w-4 h-4" />
              <span>Download PNG</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
