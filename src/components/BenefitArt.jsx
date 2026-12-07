import { Star, Lock, User, MessageCircle } from 'lucide-react'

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
)

// 1. A review in seconds: five stars light up one after another
export function ReviewArt() {
  return (
    <div className="flex items-center gap-2" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} className="star-lit w-6 h-6" style={{ animationDelay: `${i * 0.28}s` }} />
      ))}
    </div>
  )
}

// 2. A direct, private line: a typing bubble next to a lock
export function ChatArt() {
  return (
    <div className="flex items-center gap-3" aria-hidden="true">
      <div className="rounded-2xl rounded-bl-md bg-white/10 px-4 py-3 flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className="dot-bounce block w-2 h-2 rounded-full bg-gold" style={{ animationDelay: `${i * 0.18}s` }} />
        ))}
      </div>
      <Lock className="w-5 h-5 text-gold" />
    </div>
  )
}

// 3. Clear results: bars growing
export function ChartArt() {
  const heights = [38, 55, 44, 70, 62, 85, 100]
  return (
    <div className="flex items-end gap-2 h-16" aria-hidden="true">
      {heights.map((h, i) => (
        <span
          key={i}
          className={`bar-grow block w-3 rounded-t ${i === heights.length - 1 ? 'bg-gold' : 'bg-white/35'}`}
          style={{ height: `${h}%`, animationDelay: `${i * 0.12}s` }}
        />
      ))}
    </div>
  )
}

// 4. Your team involved: three people, one highlighted
export function TeamArt() {
  return (
    <div className="flex items-center -space-x-2" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`relative grid place-items-center w-12 h-12 rounded-full border bg-black ${
            i === 1 ? 'border-gold text-gold z-10' : 'border-white/25 text-white/70'
          }`}
        >
          {i === 1 && <span className="ripple absolute inset-0 rounded-full border border-gold" />}
          <User className="w-5 h-5" />
        </span>
      ))}
    </div>
  )
}

// 5. Flexible cards: two cards swap places
export function SwapArt() {
  return (
    <div className="relative h-12 w-[9rem]" aria-hidden="true">
      <span className="absolute top-0 left-0 w-14 h-12 rounded-lg border border-dashed border-white/20" />
      <span className="absolute top-0 left-20 w-14 h-12 rounded-lg border border-dashed border-white/20" />
      <span className="swap-a absolute top-0 left-0 w-14 h-12 rounded-lg bg-black border border-white/30 shadow-lg">
        <span className="absolute left-2 bottom-2 w-5 h-0.5 bg-gold" />
      </span>
      <span className="swap-b absolute top-0 left-20 w-14 h-12 rounded-lg bg-[#eeeff0] shadow-lg">
        <span className="absolute left-2 bottom-2 w-5 h-0.5 bg-gold" />
      </span>
    </div>
  )
}

// 6. Your networks in one place: three channels linked by a travelling dot
export function NetworksArt() {
  return (
    <div className="relative w-[11rem] h-12 flex items-center justify-between" aria-hidden="true">
      <span className="absolute left-[8%] right-[8%] top-1/2 h-px bg-white/20" />
      <span className="travel absolute top-1/2 -mt-[3px] w-1.5 h-1.5 rounded-full bg-gold" />
      {[Star, Instagram, MessageCircle].map((Icon, i) => (
        <span key={i} className="relative grid place-items-center w-11 h-11 rounded-full border border-white/25 bg-black text-white">
          <Icon className="w-5 h-5" />
        </span>
      ))}
    </div>
  )
}
