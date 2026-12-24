import { useEffect, useRef, useState } from 'react'
import { Star, MessageCircle, Check, Smartphone, MousePointerClick, BarChart3, ChevronDown, User } from 'lucide-react'
import { WHATSAPP_NUMBER } from '../siteConfig.js'
import Reveal from '../components/Reveal.jsx'
import useScrollReveal from '../lib/useScrollReveal.js'
import useAdminStatus from '../lib/useAdminStatus.js'
import useSiteData from '../lib/useSiteData.js'
import { supabase } from '../lib/supabase'
import RingsMark from '../components/RingsMark.jsx'
import CardShowcase from '../components/CardShowcase.jsx'
import WaslaCard from '../components/WaslaCard.jsx'
import Benefits from '../components/Benefits.jsx'
import Highlight, { Mark } from '../components/Highlight.jsx'

const Instagram = ({ size = 24, ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
)

const STRINGS = {
  fr: {
    nav: { how: 'Fonctionnement', business: 'Pour vous', personal: 'Cartes personnelles', pricing: 'Tarifs', faq: 'FAQ' },
    client: 'Espace client',
    menuVenue: 'Mon établissement',
    menuVenueSub: 'Résultats, cartes, messages',
    menuPersonal: 'Ma carte personnelle',
    menuPersonalSub: 'Profil, liens, photo',
    order: 'Commander',
    heroTitle: 'Un tap. Toutes vos connexions.',
    heroHighlight: 'connexions',
    heroText:
      'Des cartes NFC et des QR codes pour les cafés et restaurants. Avis Google, Instagram, WhatsApp, messages privés : tout est sur une seule page, à un tap. Et vous voyez ce qui marche.',
    seePricing: 'Voir les tarifs',
    previewLabel: "Aperçu de la page que vos clients voient",
    previewCta: 'Laissez-nous un avis sur Google',
    card: {
      titleA: 'Une carte. Un ',
      titleHighlight: 'tap',
      titleB: '.',
      text: "Noire d'un côté, claire de l'autre. Posée sur le comptoir ou sur la table, elle ouvre votre page en un tap.",
      models: { noir: 'Noir', blanc: 'Blanc', or: 'Or' },
      note: 'Le modèle Noir est la carte standard. Blanc et Or sont des aperçus de finitions.',
      hint: 'Touchez la carte pour la retourner.',
      flip: 'Retourner la carte',
    },
    howTitle: 'Comment ça marche',
    howHighlight: 'marche',
    steps: [
      ['Le client tape', "Il pose son téléphone sur la carte, ou scanne le QR code. Aucune application à installer."],
      [
        'Il choisit',
        "Une page à votre image s'ouvre : laisser un avis Google, suivre votre Instagram, vous écrire sur WhatsApp ou envoyer un message privé au manager.",
      ],
      [
        'Vous suivez',
        'Votre tableau de bord montre les taps, les clics vers Google et les messages reçus, carte par carte et équipier par équipier.',
      ],
    ],
    bizTitle: "Ce que ça change pour votre établissement",
    bizHighlight: 'change',
    benefits: [
      ['Un avis en quelques secondes', "Le chemin le plus court vers votre fiche Google : un tap, puis le formulaire d'avis. Plus besoin d'expliquer comment faire."],
      ['Une ligne directe avec le manager', 'Chaque client peut aussi écrire un message privé. Vous recevez ses remarques directement dans votre espace.'],
      ['Des résultats clairs', 'Taps par jour, clics vers Google, taux de conversion. Vous savez ce qui fonctionne, et à quel endroit.'],
      ['Votre équipe impliquée', 'Associez chaque carte à un équipier et voyez qui encourage le plus ses clients à laisser un avis.'],
      ['Des cartes flexibles', "Changez l'emplacement ou le rattachement d'une carte sans la réimprimer ni la reprogrammer."],
      ['Vos réseaux au même endroit', 'Instagram et WhatsApp sont à un tap, sur la même page que votre avis Google.'],
    ],
    dashTitle: 'Un tableau de bord que votre équipe comprend',
    dashHighlight: 'comprend',
    dashText:
      'Taps par jour, clics vers Google, conversion, résultats par équipier et messages privés. Sur téléphone comme sur ordinateur, avec un accès sécurisé pour vous seul.',
    dashLabels: ['Taps', 'Clics Google', 'Conversion'],
    dashNote: 'Exemple de tableau de bord. Chiffres fictifs, pour illustration.',
    personalBadge: 'Nouveau',
    personalTitle: 'Cartes de visite NFC personnelles',
    personalHighlight: 'personnelles',
    personalText:
      'Votre carte de visite en un tap : vos réseaux, votre WhatsApp, votre portfolio. Ajoutez vos liens et votre photo, puis modifiez-les à tout moment depuis votre espace.',
    personalCta: 'Commander ma carte',
    personalEdit: 'Modifier ma carte',
    personalMsg: "Bonjour Wasla NFC, je souhaite commander une carte de visite NFC personnelle.",
    pricingTitle: 'Des tarifs simples, sans surprise.',
    pricingHighlight: 'simples',
    pricingText: 'Paiement unique pour les cartes et la mise en place. La première année du tableau de bord est incluse.',
    packs: [
      {
        id: 'Start',
        forWho: 'Un petit café',
        price: '99',
        cards: 3,
        features: ['3 cartes NFC avec QR code', 'Mise en place : fiche Google, Instagram, WhatsApp', 'Espace client : 12 mois inclus'],
      },
      {
        id: 'Pro',
        forWho: 'Un restaurant avec des tables',
        price: '229',
        cards: 8,
        features: ['8 cartes NFC avec QR code', 'Mise en place : fiche Google, Instagram, WhatsApp', 'Espace client : 12 mois inclus'],
        highlight: true,
      },
      {
        id: 'Studio',
        forWho: 'Un grand établissement ou une terrasse',
        price: '399',
        cards: 15,
        features: ['15 cartes NFC avec QR code', 'Votre logo et vos couleurs imprimés', 'Espace client : 12 mois inclus'],
      },
    ],
    chain: 'Plusieurs établissements ? Un seul tableau de bord pour tous. Demandez un devis.',
    choose: 'Choisir ce pack',
    recommended: 'Recommandé',
    currency: 'DT',
    extras: [
      { big: '120', unit: 'DT par an', text: "Après la première année, par établissement. Vos cartes continuent d'ouvrir votre page." },
      { big: '220', unit: 'DT pour 2 ans', text: "Au lieu de 240 DT, si vous payez deux ans d'avance." },
      { big: '25', unit: 'DT la carte', text: "Carte supplémentaire. Remplacement d'une carte perdue : 12 DT." },
    ],
    orderTitle: 'Commander',
    orderHighlight: 'Commander',
    orderText:
      "Remplissez ce formulaire : il ouvre WhatsApp avec votre demande déjà écrite. Nous confirmons avec vous le prix, la livraison et la mise en place.",
    fName: 'Votre nom',
    fVenue: "Nom de l'établissement",
    fCity: 'Ville',
    fPack: 'Pack',
    fChain: 'Plusieurs établissements (devis)',
    fMessage: 'Message (facultatif)',
    send: 'Envoyer sur WhatsApp',
    orderMsg: (f) =>
      `Bonjour Wasla NFC, je souhaite commander le pack ${f.pack}.\nNom : ${f.name}\nÉtablissement : ${f.venue}\nVille : ${f.city || '-'}${
        f.message ? `\nMessage : ${f.message}` : ''
      }`,
    faqTitle: 'Questions fréquentes',
    faqHighlight: 'fréquentes',
    faq: [
      ['Faut-il une application ?', "Non. Vos clients posent leur téléphone sur la carte ou scannent le QR code avec l'appareil photo. Le tap fonctionne sur la plupart des téléphones récents, et le QR code sert de solution de secours."],
      ["Garantissez-vous plus d'avis ?", "Nous ne promettons aucun nombre d'avis. Nous rendons le geste simple pour chaque client, sans le filtrer ni le récompenser, comme l'exigent les règles de Google."],
      ['Puis-je déplacer une carte vers un autre établissement ?', "Oui, par un simple changement dans l'espace de gestion. La carte physique ne change pas."],
      ['Que se passe-t-il si je ne renouvelle pas ?', "Vos cartes continuent d'ouvrir votre page. Le renouvellement concerne l'espace client et son suivi."],
      ['Comment accéder à mes résultats ?', "Nous créons pour vous un accès sécurisé à l'espace client, consultable sur téléphone ou ordinateur."],
      ['Et la livraison ?', 'Nous confirmons le délai et les frais avec vous sur WhatsApp au moment de la commande.'],
    ],
    footer: 'Cartes NFC et QR codes pour connecter vos clients.',
  },
  en: {
    nav: { how: 'How it works', business: 'For you', personal: 'Personal cards', pricing: 'Pricing', faq: 'FAQ' },
    client: 'Owner area',
    menuVenue: 'My venue',
    menuVenueSub: 'Results, cards, messages',
    menuPersonal: 'My personal card',
    menuPersonalSub: 'Profile, links, photo',
    order: 'Order',
    heroTitle: 'One tap. Every connection.',
    heroHighlight: 'connection',
    heroText:
      'NFC cards and QR codes for cafés and restaurants. Google reviews, Instagram, WhatsApp, private notes: everything on one page, one tap away. And you see what works.',
    seePricing: 'See pricing',
    previewLabel: 'Preview of the page your customers see',
    previewCta: 'Review us on Google',
    card: {
      titleA: 'One card. One ',
      titleHighlight: 'tap',
      titleB: '.',
      text: 'Black on one side, light on the other. Placed on the counter or a table, it opens your page in one tap.',
      models: { noir: 'Black', blanc: 'White', or: 'Gold' },
      note: 'The Black model is the standard card. White and Gold are previews of possible finishes.',
      hint: 'Tap the card to flip it.',
      flip: 'Flip the card',
    },
    howTitle: 'How it works',
    howHighlight: 'works',
    steps: [
      ['The customer taps', 'They hold their phone to the card, or scan the QR code. No app to install.'],
      [
        'They choose',
        'A page in your style opens: leave a Google review, follow your Instagram, message you on WhatsApp, or send a private note to the manager.',
      ],
      [
        'You follow',
        'Your dashboard shows taps, Google clicks and messages received, card by card and crew member by crew member.',
      ],
    ],
    bizTitle: 'What it changes for your venue',
    bizHighlight: 'changes',
    benefits: [
      ['A review in seconds', 'The shortest path to your Google listing: one tap, then the review form. No need to explain how.'],
      ['A direct line to the manager', 'Every customer can also write a private note. You receive their comments straight in your area.'],
      ['Clear results', 'Taps per day, Google clicks, conversion rate. You know what works, and where.'],
      ['Your team involved', 'Link each card to a crew member and see who encourages their customers most.'],
      ['Flexible cards', 'Change a card’s placement or assignment without reprinting or reprogramming it.'],
      ['Your networks in one place', 'Instagram and WhatsApp are one tap away, on the same page as your Google review.'],
    ],
    dashTitle: 'A dashboard your team understands',
    dashHighlight: 'understands',
    dashText:
      'Taps per day, Google clicks, conversion, results per crew member and private messages. On phone or computer, with secure access for you alone.',
    dashLabels: ['Taps', 'Google clicks', 'Conversion'],
    dashNote: 'Sample dashboard. Fictional numbers, for illustration.',
    personalBadge: 'New',
    personalTitle: 'Personal NFC business cards',
    personalHighlight: 'Personal',
    personalText:
      'Your business card in one tap: your networks, your WhatsApp, your portfolio. Add your links and photo, then edit them any time from your own area.',
    personalCta: 'Order my card',
    personalEdit: 'Edit my card',
    personalMsg: 'Hello Wasla NFC, I would like to order a personal NFC business card.',
    pricingTitle: 'Simple pricing, no surprises.',
    pricingHighlight: 'Simple',
    pricingText: 'One payment for the cards and the setup. The first year of the dashboard is included.',
    packs: [
      {
        id: 'Start',
        forWho: 'A small café',
        price: '99',
        cards: 3,
        features: ['3 NFC cards with QR code', 'Setup: Google listing, Instagram, WhatsApp', 'Owner area: 12 months included'],
      },
      {
        id: 'Pro',
        forWho: 'A restaurant with tables',
        price: '229',
        cards: 8,
        features: ['8 NFC cards with QR code', 'Setup: Google listing, Instagram, WhatsApp', 'Owner area: 12 months included'],
        highlight: true,
      },
      {
        id: 'Studio',
        forWho: 'A large venue or terrace',
        price: '399',
        cards: 15,
        features: ['15 NFC cards with QR code', 'Your logo and colors printed', 'Owner area: 12 months included'],
      },
    ],
    chain: 'Several venues? One dashboard for all of them. Ask for a quote.',
    choose: 'Choose this pack',
    recommended: 'Recommended',
    currency: 'TND',
    extras: [
      { big: '120', unit: 'TND per year', text: 'After the first year, per venue. Your cards keep opening your page.' },
      { big: '220', unit: 'TND for 2 years', text: 'Instead of 240 TND, when you pay two years upfront.' },
      { big: '25', unit: 'TND per card', text: 'Extra card. Replacement of a lost card: 12 TND.' },
    ],
    orderTitle: 'Order',
    orderHighlight: 'Order',
    orderText:
      'Fill in this form: it opens WhatsApp with your request already written. We confirm the price, delivery and setup with you.',
    fName: 'Your name',
    fVenue: 'Venue name',
    fCity: 'City',
    fPack: 'Pack',
    fChain: 'Several venues (quote)',
    fMessage: 'Message (optional)',
    send: 'Send on WhatsApp',
    orderMsg: (f) =>
      `Hello Wasla NFC, I would like to order the ${f.pack} pack.\nName: ${f.name}\nVenue: ${f.venue}\nCity: ${f.city || '-'}${
        f.message ? `\nMessage: ${f.message}` : ''
      }`,
    faqTitle: 'Frequently asked questions',
    faqHighlight: 'asked',
    faq: [
      ['Do customers need an app?', 'No. They hold their phone to the card or scan the QR code with the camera. The tap works on most recent phones, and the QR code is the backup.'],
      ['Do you guarantee more reviews?', 'We promise no number of reviews. We make the action easy for every customer, without filtering or rewarding it, as Google’s rules require.'],
      ['Can I move a card to another venue?', 'Yes, with a simple change in the management area. The physical card stays the same.'],
      ['What if I don’t renew?', 'Your cards keep opening your page. Renewal covers the owner area and its tracking.'],
      ['How do I access my results?', 'We create a secure login for you to the owner area, available on phone or computer.'],
      ['What about delivery?', 'We confirm the delay and the cost with you on WhatsApp when you order.'],
    ],
    footer: 'NFC cards and QR codes to connect with your customers.',
  },
}

const detectLang = () => {
  try {
    return (navigator.language || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr'
  } catch {
    return 'fr'
  }
}

// Tunisian Derja lines for the benefits section (same order as the benefits)
const DERJA = {
  title: 'شنوّة تبدّل في بلاصتك؟',
  items: [
    'تاب وخلاص',
    'قولها للمدير مباشرة',
    'الأرقام قدّامك',
    'الفريق كامل معاك',
    'بدّل بلاصتها كيما تحب',
    'الإنستا والواتساب في بلاصة وحدة',
  ],
}

const ORDER = {
  fr: {
    forBusiness: 'Établissement',
    forPersonal: 'Carte personnelle',
    pack: 'Pack',
    chain: 'Plusieurs établissements (devis)',
    name: 'Votre nom',
    phone: 'Téléphone (WhatsApp si possible)',
    email: 'Email',
    emailLogin: 'Email (il servira à votre connexion)',
    venue: "Nom de l'établissement",
    city: 'Ville',
    address: 'Adresse',
    google: 'Lien Google Maps (facultatif)',
    instagram: 'Instagram (facultatif)',
    venueWa: 'WhatsApp à afficher sur la page (facultatif)',
    role: 'Titre ou métier',
    mainLink: 'Votre lien principal (Instagram, site, LinkedIn...)',
    wantedSlug: 'Nom souhaité pour votre lien (facultatif)',
    message: 'Message (facultatif)',
    send: 'Envoyer ma commande',
    thanksTitle: 'Merci, votre demande est envoyée.',
    thanksText: "WhatsApp s'est ouvert avec votre message. S'il ne s'est pas ouvert, utilisez le bouton ci-dessous. Nous vous répondons rapidement.",
    reopen: 'Ouvrir WhatsApp',
    again: 'Nouvelle commande',
    ref: 'Référence',
    personalHeading: 'Cartes de visite personnelles',
    currency: 'DT',
  },
  en: {
    forBusiness: 'Venue',
    forPersonal: 'Personal card',
    pack: 'Pack',
    chain: 'Several venues (quote)',
    name: 'Your name',
    phone: 'Phone (WhatsApp if possible)',
    email: 'Email',
    emailLogin: 'Email (it will be your login)',
    venue: 'Venue name',
    city: 'City',
    address: 'Address',
    google: 'Google Maps link (optional)',
    instagram: 'Instagram (optional)',
    venueWa: 'WhatsApp to show on the page (optional)',
    role: 'Title or job',
    mainLink: 'Your main link (Instagram, website, LinkedIn...)',
    wantedSlug: 'Wanted name for your link (optional)',
    message: 'Message (optional)',
    send: 'Send my order',
    thanksTitle: 'Thank you, your request is sent.',
    thanksText: 'WhatsApp opened with your message. If it did not, use the button below. We reply quickly.',
    reopen: 'Open WhatsApp',
    again: 'New order',
    ref: 'Reference',
    personalHeading: 'Personal business cards',
    currency: 'TND',
  },
}

const EMPTY_ORDER = {
  type: 'business', pack: '', name: '', phone: '', email: '', venue: '', city: '', address: '',
  google: '', instagram: '', venueWa: '', role: '', mainLink: '', wantedSlug: '', message: '', company: '',
}

// the message that arrives on the order WhatsApp number
const buildOrderMessage = (lang, d) => {
  const L = (fr, en) => (lang === 'fr' ? fr : en)
  const cur = L('DT', 'TND')
  const lines = [
    `${L('Nouvelle commande Wasla NFC', 'New Wasla NFC order')} (${d.ref})`,
    `${L('Type :', 'Type:')} ${d.type === 'business' ? L('Établissement', 'Venue') : L('Carte personnelle', 'Personal card')}`,
    `${L('Pack :', 'Pack:')} ${d.pack}${d.price ? ` (${d.price} ${cur})` : ''}`,
    '',
    `${L('Nom :', 'Name:')} ${d.name}`,
  ]
  const add = (label, value) => value && lines.push(`${label} ${value}`)
  add(L('Téléphone :', 'Phone:'), d.phone)
  add(L('Email :', 'Email:'), d.email)
  if (d.type === 'business') {
    add(L('Établissement :', 'Venue:'), d.venue)
    add(L('Ville :', 'City:'), d.city)
    add(L('Adresse :', 'Address:'), d.address)
    add('Google Maps :', d.google)
    add('Instagram :', d.instagram)
    add(L('WhatsApp de la page :', 'Page WhatsApp:'), d.venueWa)
  } else {
    add(L('Titre / métier :', 'Role:'), d.role)
    add(L('Lien principal :', 'Main link:'), d.mainLink)
    add(L('Lien souhaité :', 'Wanted link:'), d.wantedSlug ? `/p/${d.wantedSlug}` : '')
  }
  add(L('Message :', 'Message:'), d.message)
  return lines.join('\n')
}

function OField({ label, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-xs text-mute">{label}</span>
      {children}
    </label>
  )
}

function PackCard({ p, i, t, onChoose }) {
  return (
    <div
      style={{ '--i': i }}
      className={`stagger relative rounded-3xl p-7 flex flex-col gap-6 transition duration-300 hover:-translate-y-1 ${
        p.highlight
          ? 'bg-paper text-ink ring-2 ring-gold shadow-[0_30px_70px_-30px_rgba(245,196,0,0.45)]'
          : 'bg-white/[0.04] border border-white/10 text-paper hover:border-gold/60'
      }`}
    >
      {p.highlight && (
        <span className="absolute -top-3 left-7 rounded-full bg-gold text-ink text-xs font-semibold px-3 py-1">
          {t.recommended}
        </span>
      )}
      <div>
        <h3 className="text-xl font-semibold tracking-tight">{p.id}</h3>
        <p className={`text-sm mt-1 ${p.highlight ? 'text-mute' : 'text-paper/60'}`}>{p.forWho}</p>
      </div>
      {p.cards > 0 && p.cards <= 30 && (
        <div className="flex flex-wrap gap-1.5" aria-hidden="true">
          {Array.from({ length: p.cards }).map((_, k) => (
            <span key={k} className={`block w-6 h-4 rounded-[4px] ${p.highlight ? 'bg-ink' : 'bg-black border border-white/30'}`} />
          ))}
        </div>
      )}
      <p className="flex items-baseline gap-1.5">
        <span className="text-5xl font-semibold tracking-tight tabular-nums">{p.price}</span>
        <span className={`text-sm ${p.highlight ? 'text-mute' : 'text-paper/60'}`}>{t.currency}</span>
      </p>
      <ul className="space-y-2.5 text-sm flex-1">
        {p.features.map((f) => (
          <li key={f} className="flex items-start gap-2.5">
            <Check className={`w-4 h-4 mt-0.5 shrink-0 ${p.highlight ? 'text-ink' : 'text-gold'}`} />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <a
        href="#order"
        onClick={onChoose}
        className={`inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold transition hover:-translate-y-px ${
          p.highlight
            ? 'bg-ink text-paper hover:bg-ink-soft'
            : 'bg-gold text-ink hover:shadow-[0_0_0_1px_#F5C400,0_12px_28px_-12px_rgba(245,196,0,0.7)]'
        }`}
      >
        {t.choose}
      </a>
    </div>
  )
}

const BARS = [30, 45, 38, 60, 52, 75, 68, 90, 64, 80, 55, 70, 95, 85]

function AccountMenu({ t }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const item = 'flex flex-col rounded-xl px-3 py-2.5 transition hover:bg-soft'

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="btn-ghost">
        <User className="w-4 h-4 sm:hidden" />
        <span className="hidden sm:inline">{t.client}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-line bg-paper p-2 shadow-[0_20px_50px_-25px_rgba(0,0,0,0.35)] z-50">
          <div className="lg:hidden border-b border-line pb-2 mb-2">
            {Object.entries(t.nav).map(([key, label]) => (
              <a key={key} href={`#${key}`} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2 text-sm hover:bg-soft">
                {label}
              </a>
            ))}
          </div>
          <a href="/owner" className={item}>
            <span className="text-sm font-semibold">{t.menuVenue}</span>
            <span className="text-xs text-mute">{t.menuVenueSub}</span>
          </a>
          <a href="/personal" className={item}>
            <span className="text-sm font-semibold">{t.menuPersonal}</span>
            <span className="text-xs text-mute">{t.menuPersonalSub}</span>
          </a>
        </div>
      )}
    </div>
  )
}

function Section({ id, className = '', children }) {
  return (
    <section id={id} className={`scroll-mt-20 ${className}`}>
      <Reveal className="max-w-6xl mx-auto px-6 md:px-12">{children}</Reveal>
    </section>
  )
}

export default function Home() {
  const [lang, setLang] = useState(detectLang)
  const t = STRINGS[lang]
  const admin = useAdminStatus()
  const site = useSiteData()
  useScrollReveal([lang, site.packs])
  const O = ORDER[lang]
  const whatsapp = (site.whatsapp || WHATSAPP_NUMBER).replace(/\D/g, '')
  const waLink = (text) => `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`

  // packs come from the database (editable in the admin); the built-in ones are the fallback
  const fromRow = (row) => ({
    id: row.name,
    forWho: lang === 'fr' ? row.for_who_fr : row.for_who_en,
    price: String(+row.price),
    cards: row.cards_count,
    features: (lang === 'fr' ? row.features_fr : row.features_en) || [],
    highlight: row.highlight,
  })
  const dbBusiness = site.packs ? site.packs.filter((r) => r.kind === 'business') : []
  const businessPacks = dbBusiness.length ? dbBusiness.map(fromRow) : t.packs
  const personalPacks = site.packs ? site.packs.filter((r) => r.kind === 'personal').map(fromRow) : []

  const [order, setOrder] = useState(EMPTY_ORDER)
  const [orderState, setOrderState] = useState({ busy: false, done: null })
  const setField = (k, v) => setOrder((o) => ({ ...o, [k]: v }))
  const choosePack = (type, id) => setOrder((o) => ({ ...o, type, pack: id }))

  const packList = order.type === 'business' ? [...businessPacks, { id: 'Chain', price: '' }] : personalPacks
  const currentPack = packList.find((p) => p.id === order.pack) || packList[0]

  const submitOrder = async (e) => {
    e.preventDefault()
    if (order.company) return // hidden field filled in: a robot
    const ref = Math.random().toString(36).slice(2, 8).toUpperCase()
    const packName = currentPack ? currentPack.id : order.pack
    const price = currentPack ? currentPack.price : ''
    const link = waLink(buildOrderMessage(lang, { ...order, pack: packName, price, ref }))
    window.open(link, '_blank', 'noopener')
    setOrderState({ busy: true, done: null })
    const biz = order.type === 'business'
    // saved in the database too, so no order is ever lost (errors are ignored: WhatsApp still gets it)
    await supabase.from('orders').insert({
      reference: ref,
      kind: order.type,
      pack_name: packName,
      price_text: price ? `${price} ${O.currency}` : '',
      lang,
      customer_name: order.name,
      phone: order.phone,
      email: order.email,
      business_name: biz ? order.venue : '',
      city: biz ? order.city : '',
      address: biz ? order.address : '',
      google_link: biz ? order.google : '',
      instagram: biz ? order.instagram : '',
      venue_whatsapp: biz ? order.venueWa : '',
      role_title: biz ? '' : order.role,
      main_link: biz ? '' : order.mainLink,
      wanted_slug: biz ? '' : order.wantedSlug,
      message: order.message,
    })
    setOrderState({ busy: false, done: { ref, link } })
  }

  return (
    <div id="top" className="site min-h-screen bg-page text-ink">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-page/85 backdrop-blur border-b border-line">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <a href="#top" className="inline-flex items-center gap-2 sm:gap-2.5 text-base sm:text-lg font-semibold tracking-tight">
            <RingsMark animate className="w-9 h-[21px]" />
            <span>Wasla NFC</span>
          </a>
          <nav className="hidden lg:flex items-center gap-7 text-sm text-mute">
            {Object.entries(t.nav).map(([key, label]) => (
              <a key={key} href={`#${key}`} className="hover:text-ink transition">
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setLang((l) => (l === 'fr' ? 'en' : 'fr'))} className="btn-ghost">
              {lang === 'fr' ? 'EN' : 'FR'}
            </button>
            {admin.isAdmin && (
              <a
                href="/admin"
                className="inline-flex items-center rounded-full bg-gold text-ink px-3.5 py-2 text-xs font-semibold transition hover:-translate-y-px"
              >
                Admin
              </a>
            )}
            <AccountMenu t={t} />
            <a href="#order" className="btn-primary px-4! py-2!">
              {t.order}
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="card-stage text-paper relative overflow-hidden">
      <Section className="py-16 md:py-28">
        <div className="relative grid md:grid-cols-2 gap-14 items-center">
          <svg
            className="pointer-events-none absolute -right-40 md:-right-24 top-1/2 -translate-y-1/2 w-[30rem] md:w-[34rem] h-[30rem] md:h-[34rem] opacity-40 md:opacity-90"
            viewBox="0 0 400 400"
            fill="none"
            aria-hidden="true"
          >
            <path
              className="arc-draw"
              pathLength="1"
              d="M 30 290 A 190 190 0 1 1 340 330"
              stroke="#F5C400"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
          <div className="relative z-10 space-y-7">
            <h1 style={{ '--i': 0 }} className="enter text-5xl md:text-7xl font-semibold tracking-tight leading-[1.02]">
              <Highlight text={t.heroTitle} word={t.heroHighlight} />
            </h1>
            <p style={{ '--i': 1 }} className="enter text-paper/70 text-lg leading-relaxed max-w-md">{t.heroText}</p>
            <div style={{ '--i': 2 }} className="enter flex flex-wrap gap-3">
              <a
                href="#pricing"
                className="inline-flex items-center justify-center rounded-full bg-gold text-ink px-5 py-2.5 text-sm font-semibold transition hover:-translate-y-px hover:shadow-[0_0_0_1px_#F5C400,0_12px_28px_-12px_rgba(245,196,0,0.7)]"
              >
                {t.seePricing}
              </a>
              <a
                href="/owner"
                className="inline-flex items-center justify-center rounded-full border border-paper/30 text-paper px-5 py-2.5 text-sm font-semibold transition hover:border-gold"
              >
                {t.client}
              </a>
            </div>
          </div>

          <div style={{ '--i': 3 }} className="enter relative z-10 w-full max-w-sm mx-auto">
            <div className="card-float panel rounded-[2rem] p-7 space-y-5 text-ink shadow-[0_40px_80px_-30px_rgba(245,196,0,0.28)]">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-semibold shadow-md bg-[#D97706] text-black">
                CE
              </div>
              <div>
                <p className="text-sm text-mute">Sfax</p>
                <p className="text-2xl font-semibold tracking-tight">Café Exemple</p>
              </div>
              <div className="rounded-2xl bg-ink text-paper py-4 px-5 flex flex-col items-center gap-2">
                <span className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4" style={{ fill: '#D97706', color: '#D97706' }} />
                  ))}
                </span>
                <span className="text-sm font-semibold text-center">{t.previewCta}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm font-medium">
                <div className="flex items-center justify-center gap-2 rounded-2xl border border-line py-3">
                  <Instagram className="w-4 h-4" />
                  <span>Instagram</span>
                </div>
                <div className="flex items-center justify-center gap-2 rounded-2xl border border-line py-3">
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-paper/50 text-center mt-6">{t.previewLabel}</p>
          </div>
        </div>
      </Section>
      </div>

      {/* The card */}
      <Section id="card" className="pt-16 md:pt-24 pb-16 md:pb-24">
        <CardShowcase t={t.card} />
      </Section>

      {/* How it works */}
      <Section id="how" className="py-16 md:py-24 border-t border-line">
        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight mb-14">
          <Mark text={t.howTitle} word={t.howHighlight} />
        </h2>
        <div className="relative grid md:grid-cols-3 gap-12 md:gap-10">
          <div className="hidden md:block absolute top-7 left-[3.75rem] right-[34%] h-px bg-line">
            <span className="line-draw block h-px bg-gold" />
          </div>
          {t.steps.map(([title, text], i) => {
            const Icon = [Smartphone, MousePointerClick, BarChart3][i]
            return (
              <div key={title} className="stagger relative space-y-4" style={{ '--i': i }}>
                <span className="relative grid place-items-center w-14 h-14 rounded-2xl bg-ink text-gold">
                  {i === 0 && <span className="ripple absolute inset-0 rounded-2xl border border-gold" />}
                  <Icon className="w-6 h-6" />
                </span>
                <p className="text-sm text-mute tabular-nums">0{i + 1}</p>
                <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
                <p className="text-mute leading-relaxed">{text}</p>
              </div>
            )
          })}
        </div>
      </Section>

      {/* For your business */}
      <div className="card-stage text-paper relative overflow-hidden">
        <Section id="business" className="py-16 md:py-24">
          <Benefits
            title={t.bizTitle}
            highlight={t.bizHighlight}
            derjaTitle={DERJA.title}
            items={t.benefits.map(([title, text], i) => ({ title, text, derja: DERJA.items[i] }))}
          />
        </Section>
      </div>

      {/* Dashboard preview */}
      <Section className="py-16 md:py-24">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">
              <Mark text={t.dashTitle} word={t.dashHighlight} />
            </h2>
            <p className="text-mute text-lg leading-relaxed max-w-md">{t.dashText}</p>
          </div>
          <div>
            <div className="panel space-y-5">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-line p-4">
                  <p className="text-xs text-mute">{t.dashLabels[0]}</p>
                  <p className="text-2xl font-semibold tabular-nums mt-1">120</p>
                </div>
                <div className="rounded-2xl border border-line p-4">
                  <p className="text-xs text-mute">{t.dashLabels[1]}</p>
                  <p className="text-2xl font-semibold tabular-nums mt-1">70</p>
                </div>
                <div className="rounded-2xl bg-ink text-paper p-4">
                  <p className="text-xs text-paper/60">{t.dashLabels[2]}</p>
                  <p className="text-2xl font-semibold tabular-nums mt-1 text-gold">58%</p>
                </div>
              </div>
              <div className="flex items-end gap-1.5 h-28">
                {BARS.map((h, i) => (
                  <div
                    key={i}
                    className={`bar-grow flex-1 rounded-t ${i === BARS.length - 1 ? 'bg-gold' : 'bg-ink'}`}
                    style={{ height: `${h}%`, animationDelay: `${i * 0.12}s` }}
                  />
                ))}
              </div>
            </div>
            <p className="text-xs text-mute mt-3">{t.dashNote}</p>
          </div>
        </div>
      </Section>

      {/* Personal cards */}
      <Section id="personal" className="pb-16 md:pb-24">
        <div className="rounded-3xl bg-soft border border-line p-8 md:p-12 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div className="space-y-4 max-w-xl">
            <span className="inline-block rounded-full bg-ink text-paper text-xs font-semibold px-3 py-1">
              {t.personalBadge}
            </span>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">
              <Mark text={t.personalTitle} word={t.personalHighlight} />
            </h2>
            <p className="text-mute text-lg leading-relaxed">{t.personalText}</p>
          </div>
          <div className="flex flex-col items-start md:items-center gap-8">
            <div className="w-60 md:w-72">
              <WaslaCard model="noir" autoFlip={false} label={t.card.flip} />
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={waLink(t.personalMsg)} target="_blank" rel="noopener noreferrer" className="btn-primary">
                {t.personalCta}
              </a>
              <a href="/personal" className="btn-ghost px-5! py-2.5! text-sm!">
                {t.personalEdit}
              </a>
            </div>
          </div>
        </div>
      </Section>

      {/* Pricing */}
      <div className="card-stage text-paper relative overflow-hidden">
        <Section id="pricing" className="py-16 md:py-24">
          <div className="relative">
            <svg
              className="pointer-events-none absolute -left-44 -top-44 w-[34rem] h-[34rem] opacity-30 md:opacity-80"
              viewBox="0 0 400 400"
              fill="none"
              aria-hidden="true"
            >
              <path className="arc-draw" pathLength="1" d="M 40 300 A 190 190 0 1 1 330 330" stroke="#F5C400" strokeWidth="3" strokeLinecap="round" />
            </svg>

            <div className="relative z-10 max-w-2xl mb-14">
              <h2 className="text-4xl md:text-5xl font-semibold tracking-tight leading-[1.05]">
                <Highlight text={t.pricingTitle} word={t.pricingHighlight} />
              </h2>
              <p lang="ar" dir="rtl" className="font-arabic text-gold text-2xl mt-4" style={{ textAlign: 'left' }}>
                قدّاش؟
              </p>
              <p className="text-paper/70 text-lg leading-relaxed mt-4">{t.pricingText}</p>
            </div>

            <div className="relative z-10 grid md:grid-cols-3 gap-5 items-stretch">
              {businessPacks.map((p, i) => (
                <PackCard key={p.id} p={p} i={i} t={t} onChoose={() => choosePack('business', p.id)} />
              ))}
            </div>

            <div className="relative z-10 mt-5 rounded-3xl border border-white/15 p-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-paper/70">{t.chain}</p>
              <a
                href="#order"
                onClick={() => choosePack('business', 'Chain')}
                className="inline-flex items-center justify-center rounded-full border border-paper/30 text-paper px-4 py-2 text-xs font-semibold transition hover:border-gold"
              >
                {t.order}
              </a>
            </div>

            {personalPacks.length > 0 && (
              <div className="relative z-10 mt-16">
                <h3 className="text-2xl md:text-3xl font-semibold tracking-tight mb-6">{O.personalHeading}</h3>
                <div className="grid md:grid-cols-3 gap-5 items-stretch">
                  {personalPacks.map((p, i) => (
                    <PackCard key={p.id} p={p} i={i} t={t} onChoose={() => choosePack('personal', p.id)} />
                  ))}
                </div>
              </div>
            )}

            <div className="relative z-10 mt-8 grid md:grid-cols-3 gap-5">
              {t.extras.map((x, i) => (
                <div key={x.text} style={{ '--i': i + 3 }} className="stagger rounded-2xl border border-white/10 p-5 flex items-start gap-4">
                  <p className="shrink-0">
                    <span className="text-3xl font-semibold tabular-nums text-gold">{x.big}</span>
                    <span className="block text-xs text-paper/50 mt-0.5">{x.unit}</span>
                  </p>
                  <p className="text-sm text-paper/70 leading-relaxed">{x.text}</p>
                </div>
              ))}
            </div>
          </div>
        </Section>
      </div>

      {/* Order */}
      <div className="bg-soft border-y border-line">
        <Section id="order" className="py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-12 items-start">
            <div className="space-y-4">
              <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">
                <Mark text={t.orderTitle} word={t.orderHighlight} />
              </h2>
              <p className="text-mute text-lg leading-relaxed max-w-md">{t.orderText}</p>
            </div>

            {orderState.done ? (
              <div className="panel space-y-4">
                <h3 className="text-xl font-semibold tracking-tight">{O.thanksTitle}</h3>
                <p className="text-mute leading-relaxed">{O.thanksText}</p>
                <p className="text-sm">
                  {O.ref}: <span className="font-mono font-semibold">{orderState.done.ref}</span>
                </p>
                <div className="flex flex-wrap gap-3">
                  <a href={orderState.done.link} target="_blank" rel="noopener noreferrer" className="btn-primary">
                    {O.reopen}
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setOrder(EMPTY_ORDER)
                      setOrderState({ busy: false, done: null })
                    }}
                    className="btn-ghost"
                  >
                    {O.again}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={submitOrder} className="panel space-y-4">
                <div className="grid grid-cols-2 gap-2 rounded-full bg-soft p-1">
                  {[
                    ['business', O.forBusiness],
                    ['personal', O.forPersonal],
                  ].map(([type, label]) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setField('type', type)}
                      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                        order.type === type ? 'bg-ink text-paper' : 'text-mute hover:text-ink'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <OField label={O.pack}>
                  <select value={currentPack ? currentPack.id : ''} onChange={(e) => setField('pack', e.target.value)} className="field">
                    {packList.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.id === 'Chain' ? O.chain : `${p.id} (${p.price} ${O.currency})`}
                      </option>
                    ))}
                  </select>
                </OField>

                <div className="grid sm:grid-cols-2 gap-3">
                  <OField label={O.name}>
                    <input required maxLength={120} value={order.name} onChange={(e) => setField('name', e.target.value)} className="field" />
                  </OField>
                  <OField label={O.phone}>
                    <input required={order.type === 'business'} maxLength={40} value={order.phone} onChange={(e) => setField('phone', e.target.value)} className="field" />
                  </OField>
                </div>

                {order.type === 'business' ? (
                  <>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <OField label={O.venue}>
                        <input required maxLength={160} value={order.venue} onChange={(e) => setField('venue', e.target.value)} className="field" />
                      </OField>
                      <OField label={O.city}>
                        <input required maxLength={120} value={order.city} onChange={(e) => setField('city', e.target.value)} className="field" />
                      </OField>
                    </div>
                    <OField label={O.address}>
                      <input required maxLength={300} value={order.address} onChange={(e) => setField('address', e.target.value)} className="field" />
                    </OField>
                    <OField label={O.google}>
                      <input maxLength={500} value={order.google} onChange={(e) => setField('google', e.target.value)} className="field" />
                    </OField>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <OField label={O.instagram}>
                        <input maxLength={200} value={order.instagram} onChange={(e) => setField('instagram', e.target.value)} className="field" />
                      </OField>
                      <OField label={O.venueWa}>
                        <input maxLength={40} value={order.venueWa} onChange={(e) => setField('venueWa', e.target.value)} className="field" />
                      </OField>
                    </div>
                    <OField label={O.email}>
                      <input type="email" maxLength={160} value={order.email} onChange={(e) => setField('email', e.target.value)} className="field" />
                    </OField>
                  </>
                ) : (
                  <>
                    <OField label={O.emailLogin}>
                      <input required type="email" maxLength={160} value={order.email} onChange={(e) => setField('email', e.target.value)} className="field" />
                    </OField>
                    <OField label={O.role}>
                      <input maxLength={120} value={order.role} onChange={(e) => setField('role', e.target.value)} className="field" />
                    </OField>
                    <OField label={O.mainLink}>
                      <input required maxLength={500} value={order.mainLink} onChange={(e) => setField('mainLink', e.target.value)} className="field" />
                    </OField>
                    <OField label={O.wantedSlug}>
                      <input maxLength={60} value={order.wantedSlug} onChange={(e) => setField('wantedSlug', e.target.value)} className="field" placeholder="karim-trabelsi" />
                    </OField>
                  </>
                )}

                <OField label={O.message}>
                  <textarea rows={3} maxLength={1000} value={order.message} onChange={(e) => setField('message', e.target.value)} className="field resize-none" />
                </OField>

                {/* hidden trap for robots */}
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  name="company"
                  value={order.company}
                  onChange={(e) => setField('company', e.target.value)}
                  className="hidden"
                />

                <button type="submit" disabled={orderState.busy} className="btn-primary w-full">
                  {O.send}
                </button>
              </form>
            )}
          </div>
        </Section>
      </div>

      {/* FAQ */}
      <Section id="faq" className="py-16 md:py-24">
        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight mb-10">
          <Mark text={t.faqTitle} word={t.faqHighlight} />
        </h2>
        <div className="max-w-3xl border-t border-line">
          {t.faq.map(([q, a]) => (
            <details key={q} className="group border-b border-line py-5">
              <summary className="cursor-pointer list-none flex items-center justify-between gap-6 font-medium">
                <span>{q}</span>
                <span className="grid place-items-center w-7 h-7 shrink-0 rounded-full border border-line text-lg leading-none transition duration-300 group-open:rotate-45 group-open:bg-gold group-open:border-gold">
                  +
                </span>
              </summary>
              <p className="text-mute leading-relaxed mt-3 max-w-2xl">{a}</p>
            </details>
          ))}
        </div>
      </Section>

      {/* Footer */}
      <footer className="card-stage text-paper">
        <div className="max-w-6xl mx-auto px-6 md:px-12 py-12 flex flex-wrap items-center justify-between gap-6 text-sm text-paper/60">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2.5 text-paper font-semibold tracking-tight">
              <RingsMark className="w-9 h-[21px] text-gold" />
              Wasla NFC
            </span>
            <p>{t.footer}</p>
          </div>
          <div className="flex items-center gap-6">
            <a href="/owner" className="hover:text-gold transition">
              {t.menuVenue}
            </a>
            <a href="/personal" className="hover:text-gold transition">
              {t.menuPersonal}
            </a>
            {admin.isAdmin && (
              <a href="/admin" className="text-gold hover:underline">
                Admin
              </a>
            )}
            <a href={waLink('Bonjour Wasla NFC')} target="_blank" rel="noopener noreferrer" className="hover:text-gold transition">
              WhatsApp
            </a>
          </div>
          <p>© {new Date().getFullYear()} Wasla NFC</p>
        </div>
      </footer>
    </div>
  )
}
