import { useState } from 'react'
import WaslaCard from './WaslaCard.jsx'

export default function CardShowcase({ t }) {
  const [model, setModel] = useState('noir')

  return (
    <div className="card-stage relative overflow-hidden rounded-[2rem] bg-ink text-paper px-6 md:px-14 py-14 md:py-20 grid md:grid-cols-2 gap-12 items-center">
      <svg
        className="pointer-events-none absolute -right-28 -top-32 w-[34rem] h-[34rem] opacity-90"
        viewBox="0 0 400 400"
        fill="none"
        aria-hidden="true"
      >
        <path
          className="arc-draw"
          pathLength="1"
          d="M 40 300 A 190 190 0 1 1 330 330"
          stroke="#F5C400"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>

      <div className="relative z-10 space-y-6">
        <h2 className="text-4xl md:text-5xl font-semibold tracking-tight leading-[1.05]">
          {t.titleA}
          <span className="text-gold">{t.titleHighlight}</span>
          {t.titleB}
        </h2>
        <p className="text-paper/70 text-lg leading-relaxed max-w-md">{t.text}</p>

        <div className="flex flex-wrap gap-2" role="tablist">
          {Object.keys(t.models).map((key) => (
            <button
              key={key}
              role="tab"
              aria-selected={model === key}
              onClick={() => setModel(key)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                model === key ? 'bg-gold text-ink' : 'border border-paper/25 text-paper/75 hover:border-gold hover:text-paper'
              }`}
            >
              {t.models[key]}
            </button>
          ))}
        </div>
        <p className="text-xs text-paper/50 max-w-sm">{t.note}</p>
      </div>

      <div className="relative z-10">
        <WaslaCard model={model} label={t.flip} />
        <p className="text-xs text-paper/50 text-center mt-6">{t.hint}</p>
      </div>
    </div>
  )
}
