import { OctagonAlert, TriangleAlert, ShieldCheck } from 'lucide-react'
import type { Finding } from '../utils/analysis'

export function RiskPanel({ level, signals, guided = false, suspicious = guided }: Finding & { guided?: boolean; suspicious?: boolean }) {
  const Icon = { high: OctagonAlert, medium: TriangleAlert, low: ShieldCheck }[level]
  const title = { high: 'Alto risco de golpe', medium: suspicious ? 'Atenção / suspeito' : 'Atenção', low: guided ? 'Baixo risco' : 'Sem sinais evidentes' }[level]
  return <section className={'risk ' + level} aria-label="Resultado">
    <h2><Icon aria-hidden="true" />{title}</h2>
    {signals.length > 0 ? <ul>{signals.map(signal => <li key={signal}>{signal}</li>)}</ul> :
      <p>{guided ? 'Suas respostas não indicaram sinais de alerta.' : 'Não encontramos sinais conhecidos nessa mensagem.'}</p>}
    <p className="notice">Esta análise ajuda a perceber sinais de golpe. Antes de pagar ou passar informações, confirme pelo canal oficial.</p>
  </section>
}
