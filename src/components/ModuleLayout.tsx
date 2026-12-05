import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { modules } from '../data/content'

export function ModuleLayout({ index, children }: { index: number; children: ReactNode }) {
  const item = modules[index]
  return <div className="module-view"><a className="back" href="#inicio"><ChevronLeft size={19} aria-hidden="true"/>Início</a>
    <div className="module-heading"><span className={'tile ' + item.tone}><item.icon aria-hidden="true"/></span><h1>{item.title}</h1></div>
    <div className="panel">{children}</div>
  </div>
}
