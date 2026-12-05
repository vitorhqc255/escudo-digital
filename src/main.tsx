import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ShieldCheck } from 'lucide-react'
import { modules } from './data/content'
import { Header } from './components/Header'
import Home from './views/Home'
import Guided from './views/Guided'
import Analyzer from './views/Analyzer'
import Quiz from './views/Quiz'
import Emergency from './views/Emergency'
import EmailValidator from './views/EmailValidator'
import './styles.css'

type Page = 'inicio' | (typeof modules)[number]['id']

function route(): Page {
  return modules.find(item => '#' + item.id === location.hash)?.id ?? 'inicio'
}
function App() {
  const [page, setPage] = useState<Page>(route)
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)
  useEffect(() => {
    const navigate = () => setPage(route())
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => {
    const title = modules.find(m => m.id === page)?.title
    document.title = title ? title + ' | Escudo Digital' : 'Escudo Digital'
    if (!first.current) { main.current?.focus({ preventScroll: true }); window.scrollTo(0, 0) }
    first.current = false
  }, [page])
  const View = { inicio: Home, verificar: Guided, analisar: Analyzer, treinar: Quiz, emergencia: Emergency, email: EmailValidator }[page]
  return <><a className="skip" href="#conteudo" onClick={e => { e.preventDefault(); main.current?.focus() }}>Ir para o conteúdo</a>
    <Header page={page}/><main id="conteudo" tabIndex={-1} className="wrap" ref={main}><View/></main>
    <footer><div className="wrap footer-inner"><span><ShieldCheck size={18} aria-hidden="true"/>Escudo Digital</span><p>Ferramenta gratuita <b>·</b> Software livre (GPL v3.0) <b>·</b> Sem coleta de dados pessoais</p></div></footer>
  </>
}
createRoot(document.getElementById('root')!).render(<App/>)
