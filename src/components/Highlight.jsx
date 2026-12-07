export default function Highlight({ text, word }) {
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

export function Mark({ text, word }) {
  const i = text.indexOf(word)
  if (i < 0) return text
  return (
    <>
      {text.slice(0, i)}
      <span style={{ backgroundImage: 'linear-gradient(transparent 62%, #F5C400 62%, #F5C400 92%, transparent 92%)' }}>
        {word}
      </span>
      {text.slice(i + word.length)}
    </>
  )
}
