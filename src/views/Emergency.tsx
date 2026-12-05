import { ModuleLayout } from '../components/ModuleLayout'
import { emergencySteps } from '../data/content'

export default function Emergency() {
  return <ModuleLayout index={3}><h2>Vamos por partes</h2>
    <p className="intro">Isso pode acontecer com qualquer pessoa. Comece pelo seu banco e siga os passos abaixo.</p>
    <ol className="step-list">{emergencySteps.map(([title, text], i) => <li key={title}><span aria-hidden="true">{i + 1}</span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ol>
    <a className="source" href="https://www.bcb.gov.br/meubc/faqs/p/vitima-fez-um-pix-e-caiu-em-um-golpe">Orientação do Banco Central sobre golpes com Pix</a>
  </ModuleLayout>
}
