import RingsMark from './RingsMark.jsx'

export function Brand() {
  return (
    <span className="inline-flex items-center gap-2.5 font-semibold tracking-tight">
      <RingsMark animate className="w-9 h-[21px] text-gold" />
      <span>Wasla NFC</span>
    </span>
  )
}

export function ArcBg({ className = '-right-32 -top-40' }) {
  return (
    <svg
      className={`pointer-events-none absolute ${className} w-[34rem] h-[34rem] opacity-80 hidden md:block`}
      viewBox="0 0 400 400"
      fill="none"
      aria-hidden="true"
    >
      <path
        className="arc-draw-anim"
        pathLength="1"
        d="M 40 300 A 190 190 0 1 1 330 330"
        stroke="#F5C400"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function AuthShell({ children }) {
  return (
    <div className="card-stage min-h-screen text-paper relative overflow-hidden flex items-center justify-center px-4 py-10">
      <ArcBg className="-left-40 -top-44" />
      <div className="relative z-10 w-full max-w-sm">
        <div className="flex justify-center mb-7 text-lg">
          <Brand />
        </div>
        {children}
      </div>
    </div>
  )
}

export function Kpi({ label, value, sub, gold = false, index = 0 }) {
  return (
    <div
      className={`enter rounded-2xl p-5 ${gold ? 'bg-gold text-ink' : 'border border-white/10 bg-white/[0.05] text-paper'}`}
      style={{ '--i': index }}
    >
      <p className={`text-sm ${gold ? 'text-ink/70' : 'text-paper/60'}`}>{label}</p>
      <p className="text-4xl font-semibold tracking-tight tabular-nums mt-2">{value}</p>
      {sub && <p className={`text-xs mt-1 ${gold ? 'text-ink/70' : 'text-paper/50'}`}>{sub}</p>}
    </div>
  )
}
