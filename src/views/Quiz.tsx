import { useState, useRef, useEffect } from 'react'
import { MessageCircle, CheckCheck, CircleCheck, Info, Trophy } from 'lucide-react'
import { quiz } from '../data/content'
import { ModuleLayout } from '../components/ModuleLayout'

export default function Quiz() {
  const [index, setIndex] = useState(0)
  const [picks, setPicks] = useState<boolean[]>([])
  const heading = useRef<HTMLHeadingElement>(null)
  const navigated = useRef(false)
  useEffect(() => { if (navigated.current) heading.current?.focus() }, [index])
  const q = quiz[index]
  const answered = picks.length > index
  const correct = q && picks[index] === q.scam
  const score = picks.filter((v, i) => v === quiz[i].scam).length
  return <ModuleLayout index={2}>{q ? <>
    <label htmlFor="quiz-progress">Exemplo {index + 1} de {quiz.length}</label>
    <progress value={index + 1} max={quiz.length} id="quiz-progress"/>
    <h2 tabIndex={-1} ref={heading}>Essa mensagem parece segura?</h2>
    <div className="chat"><div className="chat-head"><MessageCircle aria-hidden="true"/><strong>{q.sender}</strong><span>{q.channel}</span></div>
    <div className="bubble">{q.text}<small>{q.time} <CheckCheck size={15} aria-hidden="true"/></small></div></div>
    <div className="actions">{[{ label: 'É golpe', value: true }, { label: 'Parece seguro', value: false }].map(({ label, value }) => <button key={label} className="secondary" disabled={answered} aria-pressed={answered && picks[index] === value} onClick={() => setPicks([...picks, value])}>{label}</button>)}</div>
    <div aria-live="polite">{answered && <div className={'feedback ' + (correct ? 'low' : 'medium')}><h3>{correct ? <CircleCheck aria-hidden="true"/> : <Info aria-hidden="true"/>}{correct ? 'Você acertou!' : 'Vamos olhar mais de perto.'}</h3><p>{q.why}</p></div>}</div>
    {answered && <button className="primary" onClick={() => { navigated.current = true; setIndex(index + 1) }}>{index === 3 ? 'Ver pontuação' : 'Próximo exemplo'}</button>}
  </> : <><Trophy className="trophy" size={42} aria-hidden="true"/><h2 tabIndex={-1} ref={heading}>Você acertou {score} de 4</h2><p className="intro">Sempre que uma mensagem pedir dinheiro ou dados, pare e confirme com quem enviou por um contato conhecido.</p>
    <button className="primary" onClick={() => { setIndex(0); setPicks([]) }}>Refazer o treino</button></>}</ModuleLayout>
}
