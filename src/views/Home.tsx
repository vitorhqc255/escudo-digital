import { ShieldCheck, LockKeyhole, ChevronRight } from 'lucide-react'
import { ShieldArt } from '../components/ShieldArt'
import { modules } from '../data/content'

export default function Home() {
  return <>
    <section className="hero"><div className="hero-text">
      <div className="hero-label"><ShieldCheck size={16} aria-hidden="true"/>Proteção contra golpes</div>
      <h1>Escudo Digital</h1>
      <p>Na dúvida se é golpe? Verifique em menos de 1 minuto.</p>
    </div><ShieldArt/></section>
    <section aria-labelledby="tools-title" className="tool-section"><h2 id="tools-title">Como podemos ajudar?</h2>
      <div className="grid gap-4 md:grid-cols-2">{modules.map(item => <a key={item.id} href={'#' + item.id} className={'tool-card ' + item.tone}>
        <span className={'tile ' + item.tone}><item.icon aria-hidden="true"/></span>
        <div className="card-copy"><h3>{item.title}</h3><p>{item.description}</p></div>
        <ChevronRight className="card-chevron" size={20} aria-hidden="true"/>
      </a>)}</div>
    </section>
    <aside className="privacy"><span className="privacy-mark"><LockKeyhole size={22} aria-hidden="true"/></span><div><strong>Sua privacidade está protegida</strong><p>As verificações acontecem no seu aparelho. Suas mensagens e respostas não são salvas nem enviadas.</p></div></aside>
  </>
}
