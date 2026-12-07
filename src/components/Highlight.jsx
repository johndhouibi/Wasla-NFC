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
