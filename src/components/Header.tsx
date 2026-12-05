import { useEffect, useRef, useState } from 'react'
import { AudioLines, Moon, Sun, Square, ShieldCheck } from 'lucide-react'

function saved(key: string) {
  try { return localStorage.getItem('escudo-' + key) } catch { return null }
}
function remember(key: string, value: string) {
  try { localStorage.setItem('escudo-' + key, value) } catch { /* A preferência continua valendo nesta sessão. */ }
}

export function Header({ page }: { page: string }) {
  const [dark, setDark] = useState(() => saved('tema') === 'escuro')
  const [font, setFont] = useState(() => {
    const value = Number(saved('fonte'))
    return [90, 100, 120].includes(value) ? value : 100
  })
  const [speaking, setSpeaking] = useState(false)
  const run = useRef(0)
  const utterance = useRef<SpeechSynthesisUtterance | null>(null)
  const available = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    remember('tema', dark ? 'escuro' : 'claro')
  }, [dark])
  useEffect(() => { document.documentElement.style.fontSize = font + '%'; remember('fonte', String(font)) }, [font])

  useEffect(() => {
    if (!available) return
    const stop = () => { run.current++; window.speechSynthesis.cancel(); utterance.current = null; setSpeaking(false) }
    const observer = new MutationObserver(stop)
    const main = document.querySelector('main')
    if (main) observer.observe(main, { childList: true, subtree: true, characterData: true })
    return () => { observer.disconnect(); stop() }
  }, [page, available])

  function listen(target?: HTMLElement) {
    if (!available) return
    const id = ++run.current
    window.speechSynthesis.cancel()
    if (speaking) { setSpeaking(false); return }
    const main = target ?? document.querySelector('main')
    if (!main) return
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
      acceptNode: node => node.parentElement?.closest('textarea, svg, [aria-hidden="true"]')
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
    })
    const parts: string[] = []
    while (walker.nextNode()) parts.push(walker.currentNode.textContent ?? '')
    const content = parts.join(' ').trim()
    if (!content) return
    const chunks = content.match(/.{1,170}(?:\s|$)|\S+/g) ?? []
    const voices = window.speechSynthesis.getVoices().filter(v => v.localService)
    const voice = voices.find(v => /^pt[-_]BR$/i.test(v.lang))
      ?? (page === 'email' ? voices.find(v => /^pt\b/i.test(v.lang)) : undefined)
    if (page === 'email' && !voice) {
      window.dispatchEvent(new Event('escudo-voz-indisponivel'))
      return
    }
    const next = (index: number) => {
      if (id !== run.current) return
      if (index >= chunks.length) { setSpeaking(false); utterance.current = null; return }
      const segment = new SpeechSynthesisUtterance(chunks[index])
      segment.lang = 'pt-BR'
      if (voice) segment.voice = voice
      segment.onend = () => next(index + 1)
      segment.onerror = () => { if (id === run.current) setSpeaking(false) }
      utterance.current = segment
      window.speechSynthesis.speak(segment)
    }
    setSpeaking(true)
    next(0)
  }

  useEffect(() => {
    const readResult = () => {
      const result = document.getElementById('email-result')
      if (result) listen(result)
    }
    window.addEventListener('escudo-ouvir-resultado', readResult)
    return () => window.removeEventListener('escudo-ouvir-resultado', readResult)
  })

  return <header className="site-header"><div className="wrap nav-inner">
    <a href="#inicio" className="brand"><span className="brand-icon"><ShieldCheck size={28} strokeWidth={2.1} aria-hidden="true"/></span>Escudo Digital</a>
    <div className="access" role="group" aria-label="Acessibilidade">
      <div className="font-controls" role="group" aria-label="Tamanho da letra">
        {[{ value: 90, label: 'A−', name: 'Letra menor' }, { value: 100, label: 'A', name: 'Letra padrão' }, { value: 120, label: 'A+', name: 'Letra maior' }].map(f => <button key={f.value} aria-label={f.name} title={f.name} aria-pressed={font === f.value} onClick={() => setFont(f.value)}><span>{f.label}</span></button>)}
      </div><span className="divider"/>
      <button className="header-action" aria-label={dark ? 'Ativar modo claro' : 'Ativar modo escuro'} aria-pressed={dark} onClick={() => setDark(!dark)}>{dark ? <Sun/> : <Moon/>}<span>{dark ? 'Modo claro' : 'Modo escuro'}</span></button>
      <button className="listen" disabled={!available} title={!available ? 'Leitura indisponível neste navegador' : undefined} onClick={() => listen()}>{speaking ? <Square/> : <AudioLines/>}{speaking ? 'Parar' : 'Ouvir'}</button>
    </div>
  </div></header>
}
