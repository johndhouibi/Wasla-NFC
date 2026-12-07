import { useEffect, useRef, useState } from 'react'
import RingsMark from './RingsMark.jsx'

const GOLD = '#F5C400'

export const THEMES = {
  noir: {
    front: { bg: '#000000', ink: '#ffffff', rings: '#c4c4c4', arabic: GOLD, nfc: GOLD },
    back: { bg: '#eeeff0', ink: '#111111', nfc: GOLD, line: GOLD },
  },
  blanc: {
    front: { bg: '#ffffff', ink: '#000000', rings: '#8a8a8a', arabic: '#A67C00', nfc: '#C99A00' },
    back: { bg: '#111111', ink: '#ffffff', nfc: GOLD, line: GOLD },
  },
  or: {
    front: { bg: GOLD, ink: '#000000', rings: '#000000', arabic: '#000000', nfc: '#000000' },
    back: { bg: '#000000', ink: '#ffffff', nfc: GOLD, line: GOLD },
  },
}

function NfcIcon({ color, className = '', style }) {
  return (
    <svg
      viewBox="0 0 36 32"
      fill="none"
      stroke={color}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path d="M5 23V9l9 14V9" />
      <path d="M19 10c3.2 3.6 3.2 8.4 0 12" />
      <path d="M23 7c4.6 5.4 4.6 12.6 0 18" />
      <path d="M27 4c6 7.2 6 16.8 0 24" />
    </svg>
  )
}

export default function WaslaCard({ model = 'noir', autoFlip = true, label = 'Flip the card' }) {
  const theme = THEMES[model] || THEMES.noir
  const [flipped, setFlipped] = useState(false)
  const [paused, setPaused] = useState(false)
  const resumeTimer = useRef(null)

  useEffect(() => {
    if (!autoFlip || paused) return
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setFlipped((f) => !f), 4800)
    return () => clearInterval(id)
  }, [autoFlip, paused])

  useEffect(() => () => clearTimeout(resumeTimer.current), [])

  const flip = () => {
    setFlipped((f) => !f)
    setPaused(true)
    clearTimeout(resumeTimer.current)
    resumeTimer.current = setTimeout(() => setPaused(false), 9000)
  }

  const faceBase = {
    containerType: 'inline-size',
    boxShadow: '0 34px 50px -28px rgba(0,0,0,0.55), 0 0 0 1px rgba(0,0,0,0.06)',
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={flipped}
      onClick={flip}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          flip()
        }
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        clearTimeout(resumeTimer.current)
        setPaused(false)
      }}
      className="card-scene w-full max-w-md mx-auto cursor-pointer select-none"
    >
      <div className="card-float" style={{ aspectRatio: '1.75' }}>
        <div className={`card-flip ${flipped ? 'is-flipped' : ''}`}>
          {/* Front */}
          <div className="card-face" style={{ ...faceBase, background: theme.front.bg, color: theme.front.ink }}>
            <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ gap: '3.2cqw' }}>
              <RingsMark style={{ width: '17cqw', color: theme.front.rings }} />
              <span
                className="font-light"
                style={{ fontSize: '7.4cqw', letterSpacing: '0.34em', paddingLeft: '0.34em', lineHeight: 1 }}
              >
                WASLA
              </span>
              <span
                lang="ar"
                dir="rtl"
                className="font-arabic"
                style={{ fontSize: '5.2cqw', color: theme.front.arabic, lineHeight: 1 }}
              >
                وصلة
              </span>
            </div>
            <NfcIcon
              color={theme.front.nfc}
              style={{ position: 'absolute', right: '5cqw', bottom: '5cqw', width: '5.6cqw' }}
            />
          </div>

          {/* Back */}
          <div className="card-face back" style={{ ...faceBase, background: theme.back.bg, color: theme.back.ink }}>
            <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ gap: '4cqw' }}>
              <div className="relative grid place-items-center" style={{ width: '14cqw', height: '14cqw' }}>
                <span className="ripple absolute inset-0 rounded-full" style={{ border: `1.5px solid ${theme.back.nfc}` }} />
                <span className="ripple d2 absolute inset-0 rounded-full" style={{ border: `1.5px solid ${theme.back.nfc}` }} />
                <span className="ripple d3 absolute inset-0 rounded-full" style={{ border: `1.5px solid ${theme.back.nfc}` }} />
                <NfcIcon color={theme.back.nfc} style={{ width: '11cqw', position: 'relative' }} />
              </div>
              <span style={{ fontSize: '2.2cqw', letterSpacing: '0.2em', paddingLeft: '0.2em', fontWeight: 500 }}>
                TAP TO CONNECT
              </span>
            </div>
            <div
              className="absolute left-0 right-0 flex flex-col items-center"
              style={{ bottom: '5cqw', gap: '1.6cqw' }}
            >
              <span style={{ width: '6cqw', height: '0.5cqw', background: theme.back.line }} />
              <span style={{ fontSize: '3.4cqw', letterSpacing: '0.3em', paddingLeft: '0.3em', fontWeight: 300, lineHeight: 1 }}>
                WASLA
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
