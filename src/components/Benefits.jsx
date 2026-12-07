import { ReviewArt, ChatArt, ChartArt, TeamArt, SwapArt, NetworksArt } from './BenefitArt.jsx'

const ARTS = [ReviewArt, ChatArt, ChartArt, TeamArt, SwapArt, NetworksArt]

function Highlight({ text, word }) {
  const i = text.indexOf(word)
  if (i < 0) return text
  return (
    <>
      {text.slice(0, i)}
      <span className="text-gold">{word}</span>
      {text.slice(i + word.length)}
    </>
  )
}

export default function Benefits({ title, highlight, derjaTitle, items }) {
  return (
    <div className="relative">
      <svg
        className="pointer-events-none absolute -right-32 -bottom-48 w-[40rem] h-[40rem] opacity-80"
        viewBox="0 0 400 400"
        fill="none"
        aria-hidden="true"
      >
        <path
          className="arc-draw"
          pathLength="1"
          d="M 20 330 A 200 200 0 0 1 380 250"
          stroke="#F5C400"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>

      <div className="relative z-10 max-w-3xl mb-14">
        <h2 className="text-4xl md:text-5xl font-semibold tracking-tight leading-[1.05]">
          <Highlight text={title} word={highlight} />
        </h2>
        <p lang="ar" dir="rtl" className="font-arabic text-gold text-2xl mt-4" style={{ textAlign: 'left' }}>
          {derjaTitle}
        </p>
      </div>

      <div className="relative z-10 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item, i) => {
          const Art = ARTS[i] || ARTS[0]
          return (
            <div
              key={item.title}
              className="stagger rounded-3xl border border-white/10 bg-white/[0.04] p-6 flex flex-col gap-6 transition duration-300 hover:-translate-y-1 hover:border-gold/60"
              style={{ '--i': i }}
            >
              <div className="h-20 flex items-center">
                <Art />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-semibold tracking-tight">{item.title}</h3>
                <p className="text-paper/65 text-sm leading-relaxed">{item.text}</p>
                <p lang="ar" dir="rtl" className="font-arabic text-gold text-lg pt-1" style={{ textAlign: 'left' }}>
                  {item.derja}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
