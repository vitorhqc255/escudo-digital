import { getDomain, parse } from 'tldts'
import type { Finding } from './analysis'

export type EmailData = {
  sender: string
  name: string
  replyTo: string
  subject: string
  body: string
  links: string[]
}
export const emptyEmail: EmailData = { sender: '', name: '', replyTo: '', subject: '', body: '', links: [] }
const emailAddress = /[\w.!#$%&'*+/=?^{}|~-]+@(?:[\p{L}\d-]+\.)+[\p{L}]{2,}/iu
export const findEmail = (text: string) => text.match(emailAddress)?.[0] ?? ''
const hasValidAddressParts = (address: string) => {
  const [user, host] = address.split('@')
  return Boolean(host) && !/(?:^|\.)-|-(?:\.|$)/.test(host) && !/^\.|\.\.|\.$/.test(user)
}

function validEmailSenderDomain(value: string) {
  const field = value.trim()
  const address = findEmail(field)
  const mailbox = field.match(/^[^<>@]*<([^<>]+)>$/)?.[1]?.trim()
  return (field === address || mailbox === address) && hasValidAddressParts(address) ? senderDomain(address) : ''
}

export const isValidEmailSender = (value: string) => Boolean(validEmailSenderDomain(value))

const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const belongs = (host: string, root: string) => host === root || host.endsWith('.' + root)
const copiesDomain = (host: string, root: string) => ('.' + host).includes('.' + root + '.') && !belongs(host, root)
const base = (host: string) => getDomain(host, { allowPrivateDomains: true }) ?? host
const senderDomain = (address: string) => {
  const host = findEmail(address).split('@')[1]
  try { return host ? new URL('https://' + host).hostname : '' } catch { return '' }
}
export function emailLinks(text: string) {
  return text.match(/(?:https?:\/\/|\/\/)[^\s<>"']+|(?<![@\p{L}\d.-])(?:[\p{L}\d-]+\.)+(?:[\p{L}]{2,}(?=\/)|com(?:\.br)?|org(?:\.br)?|net|br|xyz|click|top|ru|tk|info|online|ly|co|example)(?![\p{L}\d.@-])(?:[/?#][^\s<>"']*)?/giu) ?? []
}
const brands: { name: string; pattern: RegExp; domains: string[] }[] = [
  { name: 'Locaweb', pattern: /\blocaweb\b/, domains: ['locaweb.com.br'] },
  { name: 'Microsoft ou Outlook', pattern: /\b(microsoft|outlook|office 365|microsoft 365)\b/, domains: ['microsoft.com', 'microsoftonline.com', 'office.com', 'accountprotection.microsoft.com'] },
  { name: 'Google ou Gmail', pattern: /\b(google|gmail)\b/, domains: ['google.com', 'google.com.br'] },
  { name: 'UOL', pattern: /\buol\b/, domains: ['uol.com.br'] },
  { name: 'Zimbra', pattern: /\bzimbra\b/, domains: ['zimbra.com'] },
  { name: 'Correios', pattern: /\bcorreios\b/, domains: ['correios.com.br'] },
  { name: 'Receita Federal', pattern: /\breceita federal\b/, domains: ['gov.br'] },
  { name: 'Banco do Brasil', pattern: /\bbanco do brasil\b/, domains: ['bb.com.br'] },
  { name: 'Caixa Econômica', pattern: /\bcaixa economica\b/, domains: ['caixa.gov.br'] },
  { name: 'Itaú', pattern: /\bitau\b/, domains: ['itau.com.br'] },
  { name: 'Bradesco', pattern: /\bbradesco\b/, domains: ['bradesco.com.br', 'bradesco'] },
  { name: 'Nubank', pattern: /\bnubank\b/, domains: ['nubank.com.br'] },
  { name: 'Santander', pattern: /\bsantander\b/, domains: ['santander.com.br'] },
  { name: 'Claro', pattern: /\b(minha\s*claro|claro)\b/, domains: ['claro.com.br', 'minhaclaro.com.br'] },
  { name: 'Vivo', pattern: /\bvivo\b/, domains: ['vivo.com.br'] },
  { name: 'TIM', pattern: /\b(?:meu\s*)?tim\b/, domains: ['tim.com.br'] },
  { name: 'Oi', pattern: /\b(?:minha\s*)?oi\b/, domains: ['oi.com.br'] },
]
const urgency = /\b(urgente|ultimo aviso|em \d+ horas|imediatamente|acao obrigatoria)\b/
const accountThreat = /\b(?:(?:conta|acesso|servico|caixa postal|e-?mail)\b(?:(?!\bnao\b)[^.!?\n]){0,32}\b(?:bloquead[oa]|suspens[oa]|desativad[oa])|(?:bloqueio|suspensao|desativacao) (?:da|do|de) (?:sua |seu )?(?:conta|acesso|servico|e-?mail)|bloqueio permanente|caixa postal (?:esta )?cheia|cota de armazenamento excedida)\b/
const accessRequest = /\b(?:confirm(?:e|ar)|valid(?:e|ar)|atualiz(?:e|ar))\s+(?:(?:o|as?|os|seu|suas?|seus)\s+)*(?:acesso|login|informacoes|dados(?: cadastrais)?)\b/
const payment = /\b(fatura|boleto|nota fiscal|pagamento|cobranca|pix|protesto)\b/
const paymentChange = /\b(nov[oa]s? (?:dados bancarios|conta bancaria|chave pix)|(?:alteracao|mudanca|troca) (?:de|da|dos) (?:chave pix|dados bancarios)|pague (?:em|para) outra conta)\b/
const credentialRequest = /\b(?:envie|informe|forneca|digite|insira|compartilhe|responda com|confirme|solicitamos|precisamos d[aeo])(?:\s+(?:nos|a|o|uma?|seu|sua|atual|por favor|abaixo))*\s+(?:senha|token|codigo (?:de (?:seguranca|confirmacao|verificacao|autenticacao|acesso)|sms|que (?:voce )?recebeu))\b/
const freeProviders = new Set(['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com'])
const shorteners = ['bit.ly', 'tinyurl.com', 't.co', 'cutt.ly', 'is.gd', 'shorturl.at', 'rebrand.ly', 'encurtador.com.br']

function suspiciousHost(host: string) {
  const { domainWithoutSuffix, publicSuffix } = parse(host, { allowPrivateDomains: true })
  const label = domainWithoutSuffix ?? ''
  const digits = label.match(/\d/g)?.length ?? 0
  const hyphens = label.match(/-/g)?.length ?? 0
  return /\.(xyz|top|click|ru|tk)$/.test(host)
    || digits >= 5
    || (digits >= 2 && hyphens >= 3)
    || hyphens >= 5
    || ((publicSuffix === 'info' || publicSuffix === 'online') && (digits >= 3 || hyphens >= 3 || /^[^aeiou\d-]{8,}$/.test(label)))
}

function imitatesBrand(host: string, brand: typeof brands[number]) {
  if (!host || brand.domains.some(root => belongs(host, root))) return false
  const label = parse(host, { allowPrivateDomains: true }).domainWithoutSuffix ?? ''
  return brand.domains.some(root => {
    const brandLabel = root.split('.')[0]
    if (label === brandLabel || copiesDomain(host, root)) return true
    const remainder = label.startsWith(brandLabel) ? label.slice(brandLabel.length)
      : label.endsWith(brandLabel) ? label.slice(0, -brandLabel.length).replace(/-$/, '') : ''
    return /^-?(?:fatura|boleto|conta|pagamento|suporte|atendimento|seguranca|acesso|login|webmail|servicos|oficial|brasil|segunda-via)(?:-|$)/.test(remainder)
  })
}

export function analyzeEmail(data: EmailData): (Finding & { domain: string }) | null {
  const domain = validEmailSenderDomain(data.sender)
  if (!domain) return null
  const senderRoot = base(domain)
  const replyDomain = senderDomain(data.replyTo)
  const claim = normalize(data.subject + '\n' + data.body)
  const affirmativeClaim = claim.replace(/\b(?:nunca|jamais|nao)\s+[^.!?;\n]*/g, '')
  const name = normalize(data.name || data.sender.replace(findEmail(data.sender), '')).replace(/^[\s"'<>]+|[\s"'<>]+$/g, '')
  const warnings = new Map<string, number>()
  const add = (label: string, points: number) => warnings.set(label, points)
  const threat = accountThreat.test(claim)
  const changedPayment = paymentChange.test(claim)
  const claimedName = name.replace(/^(?:equipe|central|suporte|financeiro|atendimento|cobranca|webmail)(?:\s+d[aeo])?\s+/, '')

  if (suspiciousHost(domain)) {
    add('O domínio do remetente tem um formato ou uma terminação incomum.', 3)
  }
  for (const brand of brands) {
    if (!domain || brand.domains.some(root => belongs(domain, root))) continue
    const match = claimedName.match(brand.pattern)
    const brandName = match?.index === 0 && /^(?:$|\s*[-|–—]|\s+(?:s\.?a\.?|brasil|empresas|telecom|fibra|financeiro|atendimento|suporte|oficial)\b)/.test(claimedName.slice(match[0].length))
    if (brandName || imitatesBrand(domain, brand)) {
      add('O remetente parece imitar ' + brand.name + ' usando um domínio externo.', 5)
    }
  }
  if (freeProviders.has(senderRoot) && (threat || payment.test(claim))) {
    add('Uma cobrança ou ameaça de bloqueio veio de um endereço de e-mail gratuito.', 3)
  }
  const displayedDomain = senderDomain(data.name) || name.match(/\b(?:[a-z0-9-]+\.)+(?:com\.br|org\.br|com|net|org|br)\b/)?.[0]
  if (displayedDomain && domain && base(displayedDomain) !== senderRoot) add('O endereço no nome exibido difere do domínio do remetente.', 2)
  if (replyDomain && domain && base(replyDomain) !== senderRoot) {
    add('Ao responder, a mensagem iria para outro domínio.', 1)
  }
  if (urgency.test(claim)) add('O e-mail tenta fazer você agir depressa.', 1)
  if (threat) add('O e-mail alerta sobre bloqueio, suspensão ou perda de acesso.', 2)
  if (threat && accessRequest.test(affirmativeClaim)) {
    add('O aviso de bloqueio pede que você confirme o acesso ou seus dados.', 3)
  }
  if (changedPayment) add('O e-mail informa uma mudança nos dados de pagamento.', 2)
  if (credentialRequest.test(affirmativeClaim)) {
    add('O e-mail pede uma senha, token ou código de segurança.', 5)
  }
  for (const link of new Set([...data.links, ...emailLinks(data.subject + '\n' + data.body)])) {
    try {
      const value = link.replace(/[.,;!?)\]]+$/, '')
      const url = new URL(value.startsWith('//') ? 'https:' + value : /^https?:\/\//i.test(value) ? value : 'https://' + value)
      const host = url.hostname.replace(/\.$/, '')
      if (shorteners.some(root => belongs(host, root))) add('Um link encurtado esconde o endereço de destino.', 3)
      else if (/^\d+\.\d+\.\d+\.\d+$|^\[/.test(host)) add('Um link leva a um endereço numérico (IP).', 3)
      else if (url.username || url.password || brands.some(brand => imitatesBrand(host, brand))
        || (senderRoot && copiesDomain(host, senderRoot))) {
        add('Um link disfarça o endereço real de destino.', 5)
      } else if (suspiciousHost(host)) add('Um link aponta para um domínio com formato ou terminação incomum.', 3)
      else if (domain && base(host) !== senderRoot && (threat || changedPayment)) {
        add('O aviso de acesso ou de mudança de pagamento inclui um link para outro domínio.', 2)
      }
    } catch { /* O trecho não contém um endereço válido. */ }
  }
  const score = [...warnings.values()].reduce((sum, value) => sum + value, 0)
  const level = score >= 5 ? 'high' : score >= 3 ? 'medium' : 'low'
  return { domain, level, signals: level === 'low' ? [] : [...warnings.keys()] }
}

const ocrAddress = /(?<![@\p{L}\d.!#$%&'*+/=?^{}|~©®-])([\w.!#$%&'*+/=?^{}|~-]+?)[ \t]*(?:[&©®]|\([ \t]*(?:a[ \t]*\)|[do0qg@]\)?))[ \t]*((?:[\p{L}\d](?:[\p{L}\d-]*[\p{L}\d])?\.)+[\p{L}]{2,})(?![@\p{L}\d-]|\.[\p{L}\d-])/giu
const printAddress = new RegExp(String.raw`(?<![@\p{L}\d.!#$%&'*+/=?^{}|~-])${emailAddress.source}(?![@\p{L}\d-]|\.[\p{L}\d-])`, 'giu')
const senderHeader = /^[ \t]*(?:(?:para|to)(?:[ \t]*:|[ \t]+).*?[ \t]+(?=(?:de|remetente|from)[ \t]*:))?(?:de|remetente|from)\b(?:[ \t]*:[ \t]*|[ \t]+|$)(.*)$/i
const recipientHeader = /(?:^|(?<=[\s()[\]{}<>|,;–—]))(?:(?:para|to)(?:[ \t]*:[ \t]*|[ \t]+)|(?:cc|cco|bcc)[ \t]*:[ \t]*)|^(?:para|to)$/i
const otherHeader = /(?:^|\s)(?:(?:reply-to|responder a|date|data|enviado)[ \t]*:|(?:assunto|subject)(?:[ \t]*:|[ \t]+))/i
const subjectHeader = /^[ \t]*(?:assunto|subject)[ \t]*:[ \t]*(.*)$/im
const subjectHeaderWithoutColon = /^[ \t]*(?:assunto|subject)[ \t]+(?![ \t:])(.*)$/im
const headerMetadata = /^[ \t]*(?:(?:para|to)(?:[ \t]+|:|$)|(?:cc|cco|bcc|reply-to|responder a)[ \t]*:|(?:data|date|enviado)(?:[ \t]*:|[ \t]+\d))/i
const dateAtEnd = /(?:^|[\s,|–—-]+)(?:\d{1,2}[./-]\d{1,2}(?:[./-]\d{2,4})?|\d{4}-\d{2}-\d{2}|hoje|ontem)(?:[\s,]+(?:às\s+)?\d{1,2}:\d{2}(?::\d{2})?)?$/i
const timeAtEnd = /(?:^|[\s,|–—-]+)(?:às[ \t]+)?\d{1,2}:\d{2}(?::\d{2})?$/i

function normalizePrint(text: string) {
  return text.replace(ocrAddress, (match, user: string, host: string) => {
    if (user.startsWith('//')) return match
    const { domain, isIcann } = parse(host)
    return domain && isIcann ? user + '@' + host : match
  }).trim()
}

function* printEmails(line: string) {
  for (const match of line.matchAll(printAddress)) {
    const host = match[0].split('@')[1]
    const { domain, isIcann } = parse(host)
    if (domain && isIcann && hasValidAddressParts(match[0])) yield match
  }
}

function findPrintEmail(line: string) {
  const match = printEmails(line).next()
  return match.done ? undefined : match.value
}

function isMailboxLine(line: string, match = findPrintEmail(line)) {
  if (!match) return false
  const start = match.index ?? 0
  const before = line.slice(0, start).trim()
  const after = line.slice(start + match[0].length).trim()
  return (!before || /[<(\[]$/.test(before)) && /^[<>()\[\],;]*$/.test(after)
}

function subjectAboveSender(text: string, confirmedSenderLine: number) {
  const lines = text.split(/\r?\n/)
  const senderLine = confirmedSenderLine >= 0 ? confirmedSenderLine : lines.findIndex((line, index) =>
    senderHeader.test(line) && lines.slice(Math.max(0, index - 2), index + 3).some(line => headerMetadata.test(line)))
  if (senderLine < 1) return ''

  for (let index = senderLine - 1; index >= 0; index--) {
    const line = lines[index].trim()
    if (!line || headerMetadata.test(line) || isMailboxLine(line)) continue
    const subject = line.replace(dateAtEnd, '').replace(timeAtEnd, '').trim()
    if (subject) return subject
  }
  return ''
}

type PrintSender = { text: string; address: string; line: number }

function senderCandidates(text: string, recipients: Set<string>) {
  const lines = text.split(/\r?\n/)
  let labeled: PrintSender | undefined
  const alternatives: PrintSender[] = []
  let recipientContinues = false
  for (const [index, line] of lines.entries()) {
    const row = line.trim()
    if (!row) continue
    const value = row.match(senderHeader)?.[1]
    if (value !== undefined) {
      const field = value.split(recipientHeader, 1)[0].split(otherHeader, 1)[0].trim()
      const address = findPrintEmail(field)
      if (address) labeled ??= { text: field, address: address[0], line: index }
    }

    const recipientMarker = row.match(recipientHeader)
    const beforeRecipient = recipientMarker ? row.slice(0, recipientMarker.index).trim() : row
    const candidates = [...printEmails(beforeRecipient)]
    const mailbox = candidates.length === 1 && isMailboxLine(beforeRecipient, candidates[0])
    const continuedRecipient = recipientContinues && mailbox && !recipientMarker
    recipientContinues = false
    if (recipientMarker || continuedRecipient) {
      const field = recipientMarker ? row.slice((recipientMarker.index ?? 0) + recipientMarker[0].length) : row
      for (const match of printEmails(field)) recipients.add(match[0].toLowerCase())
      recipientContinues = !field.trim() || /[,;]$/.test(field)
    }
    if (continuedRecipient) continue
    const previous = lines[index - 1]?.match(senderHeader)?.[1]
    const wrapped = mailbox && previous !== undefined && !recipientHeader.test(previous) && !otherHeader.test(previous)
    for (const [address] of candidates) {
      const text = wrapped ? (previous.trim() + ' ' + beforeRecipient).trim() : mailbox ? beforeRecipient : address
      alternatives.push({ text, address, line: wrapped ? index - 1 : -1 })
    }
  }
  return { labeled, alternatives }
}

export function extractPrint(text: string, header = '', corner = ''): EmailData & { addresses: string[] } {
  const fullText = normalizePrint(text)
  const headerText = normalizePrint(header)
  const cornerText = normalizePrint(corner)
  const recipients = new Set<string>()
  const regions = [headerText, cornerText, fullText]
  const [focused, popup, full] = regions.map(region => senderCandidates(region, recipients))
  const isNotRecipient = (candidate: PrintSender) => !recipients.has(candidate.address.toLowerCase())
  const focusedFallback = focused.alternatives.find(isNotRecipient)
  const fullFallback = full.alternatives.find(isNotRecipient)
  const selected = focused.labeled ?? popup.labeled ?? full.labeled
    ?? focusedFallback ?? popup.alternatives.find(isNotRecipient) ?? fullFallback
  const sender = selected?.address ?? ''
  const addresses = new Map<string, string>()
  for (const region of regions) {
    for (const [address] of printEmails(region)) {
      const key = address.toLowerCase()
      if (!addresses.has(key)) addresses.set(key, address)
    }
  }
  return {
    ...emptyEmail,
    sender,
    addresses: [...addresses.values()],
    name: selected ? selected.text.replace(sender, '').replace(/[<>()\[\],;]/g, '').trim() : '',
    subject: headerText.match(subjectHeader)?.[1]?.trim() || fullText.match(subjectHeader)?.[1]?.trim()
      || subjectAboveSender(headerText, focused.labeled?.line ?? focusedFallback?.line ?? -1)
      || subjectAboveSender(fullText, full.labeled?.line ?? fullFallback?.line ?? -1)
      || headerText.match(subjectHeaderWithoutColon)?.[1]?.trim() || fullText.match(subjectHeaderWithoutColon)?.[1]?.trim() || '',
    body: fullText || headerText || cornerText,
  }
}
