import { useState } from 'react'
import { ScanSearch } from 'lucide-react'
import { ModuleLayout } from '../components/ModuleLayout'
import { RiskPanel } from '../components/RiskPanel'
import { analyze, type Finding } from '../utils/analysis'

const examples = [
  ['Exemplo de golpe', 'Último aviso! Sua encomenda está retida. Pague a taxa por Pix hoje para evitar o bloqueio. Clique aqui: https://correios-taxa.example/pagar'],
  ['Exemplo seguro', 'Olá! Sua consulta na clínica está marcada para amanhã às 10h. Você pode confirmar respondendo SIM.'],
]

export default function Analyzer() {
  const [text, setText] = useState('')
  const [result, setResult] = useState<Finding | null>(null)
  const change = (value: string) => { setText(value); setResult(null) }
  return <ModuleLayout index={1}>
    <form onSubmit={e => { e.preventDefault(); if (text.trim()) setResult(analyze(text)) }}>
      <label htmlFor="message" className="field-label">Cole a mensagem ou o link</label>
      <p id="input-hint" className="intro">O conteúdo é verificado aqui, sem abrir o link. Evite incluir nomes, senhas ou números de documentos.</p>
      <textarea id="message" aria-describedby="input-hint" rows={6} value={text} onChange={e => change(e.target.value)} placeholder="Cole aqui o que você recebeu…" spellCheck={false} autoComplete="off"/>
      <p className="example-label">Quer testar com um exemplo?</p><div className="actions">{examples.map(([label, value]) => <button type="button" className="secondary" key={label} onClick={() => change(value)}>{label}</button>)}</div>
      <button className="primary" disabled={!text.trim()}><ScanSearch size={20} aria-hidden="true"/>Analisar agora</button>
    </form>
    <div aria-live="polite" aria-atomic="true">{result && <RiskPanel {...result}/>}</div>
  </ModuleLayout>
}
