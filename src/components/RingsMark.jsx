export default function RingsMark({ className = '', animate = false, style }) {
  return (
    <svg
      viewBox="0 0 44 26"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <circle className={animate ? 'ring-l' : ''} cx="16" cy="13" r="9.5" />
      <circle className={animate ? 'ring-r' : ''} cx="28" cy="13" r="9.5" />
    </svg>
  )
}
