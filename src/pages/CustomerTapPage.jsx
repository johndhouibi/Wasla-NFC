import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Star, MessageCircle, Send, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from '../lib/supabase';
import RingsMark from '../components/RingsMark.jsx';
import PersonalCardPage from './PersonalCardPage.jsx';

// lucide-react no longer ships brand icons, so Instagram is defined here.
const Instagram = ({ className = '' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const STRINGS = {
  fr: {
    loading: 'Chargement...',
    inactive: "Cette carte n'est pas encore activée.",
    code: 'Code',
    review: 'Laissez-nous un avis sur Google',
    reviewSub: 'Cela prend quelques secondes',
    followUs: 'Suivez-nous',
    writeUs: 'Écrivez-nous',
    noteToggle: 'Envoyer un message privé au manager',
    notePlaceholder: 'Une remarque ou une suggestion pour le manager...',
    send: 'Envoyer le message',
    sending: 'Envoi...',
    thanks: "Merci ! Votre message a été transmis à l'équipe.",
    greeting: 'Bonjour',
  },
  en: {
    loading: 'Loading...',
    inactive: 'This NFC card is not active yet.',
    code: 'Code',
    review: 'Review us on Google',
    reviewSub: 'It only takes a few seconds',
    followUs: 'Follow us',
    writeUs: 'Message us',
    noteToggle: 'Send a private note to the manager',
    notePlaceholder: 'Share a quick thought or suggestion with the manager...',
    send: 'Send private note',
    sending: 'Sending...',
    thanks: 'Thank you. Your message was sent to the team.',
    greeting: 'Hello',
  },
};

const detectLang = () => {
  try {
    return (navigator.language || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr';
  } catch {
    return 'fr';
  }
};

// Relative luminance of a #rrggbb color, used to keep text readable on any brand color.
const luminance = (hex) => {
  const h = (hex || '').replace('#', '');
  if (h.length !== 6) return 0.5;
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const Stage = ({ children }) => (
  <div className="card-stage min-h-screen text-paper relative overflow-hidden flex justify-center px-4 py-10">
    {children}
  </div>
);

export default function CustomerTapPage() {
  const { cardCode } = useParams();
  const [lang, setLang] = useState(detectLang);
  const [loading, setLoading] = useState(true);
  const [cardData, setCardData] = useState(null);
  const [errorMsg, setErrorMsg] = useState(false);
  const [personalSlug, setPersonalSlug] = useState(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [noteSent, setNoteSent] = useState(false);
  const [submittingNote, setSubmittingNote] = useState(false);

  const t = STRINGS[lang];

  const trackEvent = async (businessId, cardId, eventType, feedbackMessage = null) => {
    if (!businessId) return;
    try {
      await supabase.from('analytics_events').insert({
        business_id: businessId,
        card_id: cardId,
        event_type: eventType,
        feedback_message: feedbackMessage,
      });
    } catch (err) {
      console.warn('tracking failed', err);
    }
  };

  useEffect(() => {
    async function loadCard() {
      setLoading(true);
      const code = (cardCode || '').trim().toUpperCase();

      let { data: card, error } = await supabase
        .from('cards')
        .select('id, card_code, label, card_type, personal_profiles(slug), businesses(*)')
        .eq('card_code', code)
        .single();

      // before the card-types SQL has been run, fall back to the original query
      if (error && error.code !== 'PGRST116') {
        ({ data: card, error } = await supabase
          .from('cards')
          .select('id, card_code, label, businesses(*)')
          .eq('card_code', code)
          .single());
      }

      // a card set to "personal" shows that person's personal card page
      if (!error && card && card.card_type === 'personal') {
        const slug = card.personal_profiles?.slug;
        if (slug) setPersonalSlug(slug);
        else setErrorMsg(true);
        setLoading(false);
        return;
      }

      if (error || !card || !card.businesses) {
        setErrorMsg(true);
        setLoading(false);
        return;
      }

      setCardData(card);
      setLoading(false);

      // Count one page view per card per browser session (avoids reload spam).
      let alreadyCounted = false;
      try {
        const key = `viewed:${card.id}`;
        alreadyCounted = sessionStorage.getItem(key) === '1';
        if (!alreadyCounted) sessionStorage.setItem(key, '1');
      } catch {
        /* storage unavailable, count anyway */
      }
      if (!alreadyCounted) trackEvent(card.businesses.id, card.id, 'page_view');
    }

    loadCard();
  }, [cardCode]);

  if (loading) {
    return (
      <Stage>
        <div className="relative z-10 self-center flex flex-col items-center gap-4 text-paper/70 text-sm">
          <RingsMark animate className="w-14 h-8 text-gold" />
          {t.loading}
        </div>
      </Stage>
    );
  }

  if (personalSlug) {
    return <PersonalCardPage slug={personalSlug} />;
  }

  if (errorMsg || !cardData) {
    return (
      <Stage>
        <div className="relative z-10 self-center text-center space-y-2">
          <RingsMark className="w-14 h-8 text-gold mx-auto mb-4" />
          <p className="text-lg font-semibold tracking-tight">{t.inactive}</p>
          <p className="text-xs text-paper/50">
            {t.code} <span className="font-mono">{cardCode}</span>
          </p>
        </div>
      </Stage>
    );
  }

  const biz = cardData.businesses;
  const accent = biz.accent_color || '#D97706';
  const glow = luminance(accent) > 0.12 ? accent : '#F5C400';
  const tileText = luminance(accent) > 0.4 ? '#000000' : '#ffffff';

  const googleReviewUrl = biz.google_place_id
    ? `https://search.google.com/local/writereview?placeid=${encodeURIComponent(biz.google_place_id)}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${biz.name} ${biz.city || ''}`.trim())}`;
  const igUrl = biz.instagram_handle
    ? `https://instagram.com/${biz.instagram_handle.replace(/^@/, '')}`
    : null;
  const cleanPhone = (biz.whatsapp_number || '').replace(/\D/g, '');
  const waUrl =
    cleanPhone.length > 3
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`${t.greeting} ${biz.name},`)}`
      : null;

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setSubmittingNote(true);
    await trackEvent(biz.id, cardData.id, 'private_feedback', noteText.trim());
    setSubmittingNote(false);
    setNoteSent(true);
    setNoteText('');
  };

  const tileClass =
    'group flex flex-col items-start gap-4 rounded-3xl border border-white/12 bg-white/[0.05] p-5 transition duration-300 hover:-translate-y-1 hover:border-gold/70 active:scale-[0.99]';

  return (
    <Stage>
      {/* gold arc drawing itself behind the venue mark */}
      <svg
        className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-24 w-[44rem] max-w-none h-[44rem] opacity-80"
        viewBox="0 0 400 400"
        fill="none"
        aria-hidden="true"
      >
        <path
          className="arc-draw-anim"
          pathLength="1"
          d="M 30 300 A 190 190 0 1 1 370 300"
          stroke={glow}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      <div className="relative z-10 w-full max-w-md flex flex-col items-center">
        <button
          type="button"
          onClick={() => setLang((l) => (l === 'fr' ? 'en' : 'fr'))}
          className="self-end rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-semibold text-paper/80 transition hover:border-gold hover:text-paper"
        >
          {lang === 'fr' ? 'EN' : 'FR'}
        </button>

        {/* venue mark with the tap ripple */}
        <div className="relative mt-8 w-20 h-20 grid place-items-center">
          <span className="tap-burst absolute inset-0 rounded-full border-2" style={{ borderColor: glow }} />
          <span className="ripple absolute inset-0 rounded-full border" style={{ borderColor: glow }} />
          <span className="ripple d2 absolute inset-0 rounded-full border" style={{ borderColor: glow }} />
          <span className="ripple d3 absolute inset-0 rounded-full border" style={{ borderColor: glow }} />
          <div
            className="pop-in relative w-20 h-20 rounded-[1.6rem] grid place-items-center text-2xl font-semibold shadow-[0_20px_50px_-15px_rgba(245,196,0,0.45)]"
            style={{ backgroundColor: accent, color: tileText }}
          >
            {biz.name.slice(0, 2).toUpperCase()}
          </div>
        </div>

        <div className="enter text-center mt-7 space-y-2" style={{ '--i': 0 }}>
          {biz.city && <p className="text-sm text-paper/55">{biz.city}</p>}
          <h1 className="text-4xl font-semibold tracking-tight leading-tight">{biz.name}</h1>
          {biz.tagline && <p className="text-paper/65 leading-relaxed max-w-xs mx-auto">{biz.tagline}</p>}
        </div>

        {/* Google review: the main action */}
        <a
          href={googleReviewUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent(biz.id, cardData.id, 'google_click')}
          className="enter relative mt-9 w-full rounded-3xl bg-gold text-ink py-6 px-5 flex flex-col items-center gap-2.5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_25px_60px_-20px_rgba(245,196,0,0.7)] active:scale-[0.99]"
          style={{ '--i': 2 }}
        >
          <span className="shine" />
          <span className="flex items-center gap-1.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <Star
                key={i}
                className="star-pop w-6 h-6 fill-ink text-ink"
                style={{ animationDelay: `${0.95 + i * 0.12}s` }}
              />
            ))}
          </span>
          <span className="text-lg font-semibold tracking-tight text-center">{t.review}</span>
          <span className="text-xs text-ink/65">{t.reviewSub}</span>
        </a>

        {/* Instagram and WhatsApp */}
        {(igUrl || waUrl) && (
          <div className={`mt-4 w-full grid gap-4 ${igUrl && waUrl ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {igUrl && (
              <a
                href={igUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent(biz.id, cardData.id, 'instagram_click')}
                className={`enter ${tileClass}`}
                style={{ '--i': 3 }}
              >
                <span className="grid place-items-center w-12 h-12 rounded-2xl bg-white/10 text-gold transition group-hover:bg-gold group-hover:text-ink">
                  <Instagram className="w-6 h-6" />
                </span>
                <span>
                  <span className="block font-semibold tracking-tight">Instagram</span>
                  <span className="block text-xs text-paper/55 mt-0.5">{t.followUs}</span>
                </span>
              </a>
            )}
            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent(biz.id, cardData.id, 'whatsapp_click')}
                className={`enter ${tileClass}`}
                style={{ '--i': 4 }}
              >
                <span className="grid place-items-center w-12 h-12 rounded-2xl bg-white/10 text-gold transition group-hover:bg-gold group-hover:text-ink">
                  <MessageCircle className="w-6 h-6" />
                </span>
                <span>
                  <span className="block font-semibold tracking-tight">WhatsApp</span>
                  <span className="block text-xs text-paper/55 mt-0.5">{t.writeUs}</span>
                </span>
              </a>
            )}
          </div>
        )}

        {/* Private note */}
        <div className="enter w-full mt-8 border-t border-white/10 pt-4" style={{ '--i': 5 }}>
          <button
            type="button"
            onClick={() => {
              setNoteOpen((prev) => !prev);
              setNoteSent(false);
            }}
            className="w-full flex items-center justify-between text-sm text-paper/60 hover:text-paper transition py-1"
          >
            <span>{t.noteToggle}</span>
            {noteOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {noteOpen && (
            <div className="mt-3">
              {noteSent ? (
                <div className="flex items-center gap-2 text-sm rounded-xl border border-gold/40 bg-gold/10 p-3.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-gold" />
                  <span>{t.thanks}</span>
                </div>
              ) : (
                <form onSubmit={handleFeedbackSubmit} className="space-y-3">
                  <textarea
                    rows={3}
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder={t.notePlaceholder}
                    className="w-full resize-none rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-paper placeholder:text-paper/40 outline-none transition focus:border-gold"
                  />
                  <button
                    type="submit"
                    disabled={submittingNote || !noteText.trim()}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gold text-ink px-5 py-2.5 text-sm font-semibold transition disabled:opacity-40"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submittingNote ? t.sending : t.send}</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        <div className="enter mt-10 flex items-center gap-3 text-xs text-paper/45" style={{ '--i': 6 }}>
          <RingsMark className="w-7 h-4 text-gold" />
          <span>Wasla NFC</span>
          <span className="font-mono">{cardData.card_code}</span>
        </div>
      </div>
    </Stage>
  );
}
