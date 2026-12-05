import { useEffect, useRef, useState } from 'react'
import { AudioLines, ClipboardList, ImagePlus, MailSearch } from 'lucide-react'
import { ModuleLayout } from '../components/ModuleLayout'
import { RiskPanel } from '../components/RiskPanel'
import { analyzeEmail, emptyEmail, isValidEmailSender, type EmailData } from '../utils/emailAnalysis'

const modes = [
  { id: 'image', label: 'Enviar print do e-mail (imagem ou Ctrl+V)', hint: 'Mais fácil • leitura automática', icon: ImagePlus },
  { id: 'manual', label: 'Colar dados do e-mail', hint: 'Mais preciso • copie e cole', icon: ClipboardList },
] as const
const samples = [
  { label: 'Bloqueio de conta', sender: 'Suporte Locaweb <suporte@aviso-conta.example>', subject: 'Sua conta será bloqueada hoje', body: 'Último aviso. Sua caixa postal está cheia. Para validar acesso, use https://webmail-cota.example/confirmar.' },
  { label: 'Boleto atrasado', sender: 'financeiro@cobranca12345.top', subject: 'Boleto atrasado — ação obrigatória', body: 'Evite protesto hoje. Confira a alteração de chave Pix em https://pagamento-alerta.example/consulta.' },
]
const imageTypes = ['image/png', 'image/jpeg', 'image/webp']

export default function EmailValidator() {
  const [mode, setMode] = useState(0)
  const [email, setEmail] = useState<EmailData>(emptyEmail)
  const [printAddresses, setPrintAddresses] = useState<string[]>([])
  const [result, setResult] = useState<ReturnType<typeof analyzeEmail>>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const [printRead, setPrintRead] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [senderError, setSenderError] = useState(false)
  const senderInput = useRef<HTMLInputElement>(null)
  const job = useRef<AbortController | null>(null)

  useEffect(() => {
    const unavailable = () => setError('A leitura precisa de uma voz em português instalada no aparelho.')
    window.addEventListener('escudo-voz-indisponivel', unavailable)
    return () => {
      job.current?.abort()
      window.removeEventListener('escudo-voz-indisponivel', unavailable)
    }
  }, [])

  function switchMode(index: number) {
    if (index === mode) return
    job.current?.abort()
    job.current = null
    setMode(index)
    setEmail(emptyEmail)
    setPrintAddresses([])
    setProgress(null)
    setPrintRead(false)
    setSenderError(false)
    setResult(null)
    setStatus('')
    setError('')
  }

  async function loadPrint(file: File) {
    if (!imageTypes.includes(file.type)) {
      setError('Escolha uma imagem PNG, JPG ou WEBP.')
      return
    }
    if (file.size > 15 * 1024 * 1024) {
      setError('Escolha um arquivo de até 15 MB.')
      return
    }
    job.current?.abort()
    const task = new AbortController()
    job.current = task
    setError('')
    setStatus('')
    setEmail(emptyEmail)
    setPrintAddresses([])
    setResult(null)
    setProgress(0)
    setPrintRead(false)
    setSenderError(false)
    try {
      const { readPrint } = await import('../utils/ocr')
      const { addresses, ...data } = await readPrint(file, value => { if (!task.signal.aborted) setProgress(value) }, task.signal)
      if (task.signal.aborted) return
      setPrintRead(true)
      setEmail(data)
      setPrintAddresses(addresses)
      if (data.body) setStatus('Texto extraído. Confira os dados antes de analisar.')
      else setError('A imagem não trouxe texto legível. Tente um print mais nítido ou cole o texto.')
    } catch {
      if (!task.signal.aborted) {
        setStatus('')
        setError('Não foi possível ler a imagem. Tente um print mais nítido ou cole o texto.')
      }
    } finally {
      if (!task.signal.aborted) { job.current = null; setProgress(null) }
    }
  }

  function edit(field: 'sender' | 'subject' | 'body', value: string) {
    setEmail(current => ({ ...current, [field]: value, name: field === 'sender' ? '' : current.name }))
    if (field === 'sender' && isValidEmailSender(value)) setSenderError(false)
    setResult(null)
  }

  useEffect(() => {
    if (modes[mode].id !== 'image') return
    const pasteImage = (event: ClipboardEvent) => {
      const item = Array.from(event.clipboardData?.items ?? []).find(item => item.kind === 'file' && imageTypes.includes(item.type))
      const file = item?.getAsFile()
      if (file) { event.preventDefault(); void loadPrint(file) }
    }
    window.addEventListener('paste', pasteImage)
    return () => window.removeEventListener('paste', pasteImage)
  }, [mode])

  const senderMissing = printRead && !email.sender.trim()

  return <ModuleLayout index={4}>
    <div>
      <details className="email-guide" open>
        <summary>Como verificar seu e-mail sem risco</summary>
        <ol>
          <li><strong>Localize o remetente.</strong> No Outlook, clique no nome de quem enviou para ver o cartão de contato. No Gmail, abra <b>Mostrar detalhes</b> pela seta ao lado do destinatário. No Webmail Locaweb, clique com o botão direito na mensagem e escolha <b>Mais opções → Exibir código-fonte</b>.</li>
          <li><strong>Encontre o endereço completo.</strong> No Outlook, veja o e-mail no cartão de contato. No Gmail e no Webmail Locaweb, procure o campo <b>De</b> ou <b>From</b>.</li>
          <li><strong>Tire um print ou copie os dados.</strong> Capture a tela com o endereço visível para enviar ou colar a imagem com Ctrl+V. Se preferir, copie o endereço, o assunto e o texto da mensagem para colar nos campos.</li>
        </ol>
      </details>
      <div className="email-tabs" role="tablist" aria-label="Como trazer o e-mail">
        {modes.map(({ id, label, hint, icon: Icon }, index) => <button className="secondary" key={id} id={'email-tab-' + id}
          type="button" role="tab" aria-selected={mode === index} aria-controls="email-input" tabIndex={mode === index ? 0 : -1}
          onClick={() => switchMode(index)} onKeyDown={event => {
            const next = {
              ArrowLeft: (index + modes.length - 1) % modes.length,
              ArrowRight: (index + 1) % modes.length,
              Home: 0,
              End: modes.length - 1,
            }[event.key]
            if (next === undefined) return
            event.preventDefault()
            switchMode(next)
            document.getElementById('email-tab-' + modes[next].id)?.focus()
          }}><Icon size={22} aria-hidden="true"/><span>{label}<small>{hint}</small></span></button>)}
      </div>
      <div role="tabpanel" id="email-input" aria-labelledby={'email-tab-' + modes[mode].id} tabIndex={0}>
        {modes[mode].id === 'manual' ? <div className="actions email-examples">{samples.map(({ label, ...sample }) => <button key={label} className="secondary" type="button"
          onClick={() => { setEmail({ ...emptyEmail, ...sample }); setResult(null); setSenderError(false); setStatus('Exemplo preenchido. Selecione Analisar E-mail.'); setError('') }}>Testar e-mail falso ({label})</button>)}</div>
          : <div className="email-upload" onDragOver={event => event.preventDefault()} onDrop={event => {
            event.preventDefault()
            if (event.dataTransfer.files[0]) void loadPrint(event.dataTransfer.files[0])
          }}>
            <label className="secondary" htmlFor="email-file">Selecionar imagem</label>
            <input id="email-file" className="sr-only" type="file" accept={imageTypes.join(',')}
              onChange={event => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ''; if (file) void loadPrint(file) }}/>
            <p>Use PNG, JPG ou WEBP. Você também pode arrastar o print ou colá-lo com Ctrl+V.</p>
            <p className="email-upload-tip">Dica: se o print for de tela inteira, recorte perto do cabeçalho para facilitar a leitura.</p>
          </div>}
        {progress !== null && <div><label htmlFor="email-progress">Lendo a imagem no seu aparelho...</label>
          <progress id="email-progress" max={100} value={progress || undefined}/></div>}
        <p role="status">{status}</p><p role="alert" className="email-error">{error}</p>
        <form noValidate onSubmit={event => {
          event.preventDefault()
          if (progress !== null) return
          const analysis = analyzeEmail(email)
          setResult(analysis)
          setError('')
          setSenderError(!analysis)
          if (!analysis) senderInput.current?.focus()
        }} className="email-form">
          <div>
            <label>E-mail de quem enviou (Remetente)
              <input ref={senderInput} type="text" inputMode="email" required autoComplete="off" spellCheck={false}
                value={email.sender} placeholder="suporte@empresa.com" disabled={progress !== null} aria-invalid={senderError}
                aria-describedby={senderError ? 'email-sender-error' : senderMissing ? 'email-sender-warning' : undefined}
                onChange={event => edit('sender', event.target.value)}/>
            </label>
            {senderError
              ? <p id="email-sender-error" className="email-error" role="alert">Para analisar o e-mail, preencha o endereço de quem enviou (ex: nome@empresa.com).</p>
              : senderMissing && <p id="email-sender-warning" className="email-warning" role="status">Não conseguimos identificar o e-mail do remetente na imagem. Digite ou cole o endereço acima para uma análise mais precisa.</p>}
            {printAddresses.length > 1 && <div className="email-addresses" role="group" aria-labelledby="email-address-help">
              <p id="email-address-help">Outros e-mails encontrados no print (clique se precisar trocar):</p>
              <div className="email-address-buttons">
                {printAddresses.map(address => {
                  const selected = address.toLowerCase() === email.sender.trim().toLowerCase()
                  return <button key={address} className="secondary" type="button" aria-pressed={selected}
                    onClick={() => { if (!selected) edit('sender', address) }}>{address}</button>
                })}
              </div>
            </div>}
          </div>
          <label>Assunto do e-mail
            <input type="text" value={email.subject} disabled={progress !== null} onChange={event => edit('subject', event.target.value)}/>
          </label>
          <label>Conteúdo / texto do e-mail<textarea rows={7} spellCheck={false} value={email.body} disabled={progress !== null} onChange={event => edit('body', event.target.value)}/></label>
          <button className="primary" disabled={progress !== null}><MailSearch size={20} aria-hidden="true"/>Analisar E-mail</button>
        </form>
      </div>
      <div aria-live="polite" aria-atomic="true">
        {result && <div id="email-result">
          <p className="email-domain"><strong>Domínio do remetente</strong> {result.domain || 'Não identificado'}</p>
          <RiskPanel {...result} suspicious/>
          <h3>O que não fazer</h3><p>Não clique nos links, não responda e não baixe os anexos.</p>
          <h3>O que fazer</h3><p>Confirme com o fornecedor pelo telefone ou canal oficial que você já conhece. Se for um e-mail de trabalho, procure o suporte de TI da empresa.</p>
        </div>}
      </div>
      {result && <button type="button" className="secondary email-listen" disabled={!('speechSynthesis' in window)}
        onClick={() => window.dispatchEvent(new Event('escudo-ouvir-resultado'))}><AudioLines size={20} aria-hidden="true"/>Ouvir resultado</button>}
    </div>
  </ModuleLayout>
}
