import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, Check, X, CircleHelp } from 'lucide-react'
import { scenarios } from '../data/content'
import { guidedRisk, type Answer } from '../utils/analysis'
import { ModuleLayout } from '../components/ModuleLayout'
import { RiskPanel } from '../components/RiskPanel'

const choices = [{ answer: 'Sim', icon: Check }, { answer: 'Não', icon: X }, { answer: 'Não tenho certeza', icon: CircleHelp }] as const
export default function Guided() {
  const [selected, select] = useState<number | null>(null)
  const [answers, setAnswers] = useState<Answer[]>([])
  const heading = useRef<HTMLHeadingElement>(null)
  const interacted = useRef(false)
  const current = selected === null ? null : scenarios[selected]
  const step = answers.length
  useEffect(() => { if (interacted.current) heading.current?.focus() }, [selected, step])
  const reset = () => { select(null); setAnswers([]) }
  const back = () => step ? setAnswers(answers.slice(0, -1)) : reset()

  return <ModuleLayout index={0}>
    {!current ? <><h2 ref={heading} tabIndex={-1}>Qual situação aconteceu com você?</h2><p className="intro">Escolha a opção mais parecida com o que você recebeu.</p>
      <div className="choices">{scenarios.map((s, i) => <button key={s.title} onClick={() => { interacted.current = true; select(i) }}><s.icon aria-hidden="true"/>{s.title}</button>)}</div></>
      : step < current.questions.length ? <>
        <p className="kicker">{current.title}</p>
        <label htmlFor="question-progress">Pergunta {step + 1} de {current.questions.length}</label>
        <progress id="question-progress" value={step + 1} max={current.questions.length}/>
        <h2 ref={heading} tabIndex={-1}>{current.questions[step]}</h2>
        <div className="choices">{choices.map(({ answer, icon: Icon }) => <button key={answer} onClick={() => setAnswers([...answers, answer])}><Icon aria-hidden="true"/>{answer}</button>)}</div>
        <button className="back" onClick={back}><ChevronLeft aria-hidden="true"/>Voltar</button>
      </> : <>
        <h2 ref={heading} tabIndex={-1}>Resultado da verificação</h2>
        <RiskPanel guided level={guidedRisk(answers, current.critical)} signals={[
          ...current.signs.filter((_, i) => answers[i] === 'Sim'),
          ...(answers.includes('Não tenho certeza') ? ['Algumas respostas ficaram em dúvida. Vale confirmar antes de continuar.'] : []),
        ]}/>
        <h3>O que não fazer</h3><ul><li>{current.avoid}</li><li>Não compartilhe códigos de confirmação.</li></ul>
        <h3>O que fazer agora</h3><ul><li>{current.action}</li><li>Se já enviou dinheiro ou dados, consulte o <a href="#emergencia">guia de emergência</a>.</li></ul>
        <button className="primary" onClick={reset}>Verificar outra situação</button>
      </>}
  </ModuleLayout>
}
