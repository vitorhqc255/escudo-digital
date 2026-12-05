export type Risk = 'high' | 'medium' | 'low'
export type Finding = { level: Risk; signals: string[] }

const rules: { expression: RegExp; label: string; weight: number }[] = [
  { expression: /\b(hoje|agora|urgente|imediat[oa]|ultim[oa] aviso|ultim[oa] chance)\b/, label: 'A mensagem tenta apressar sua decisão.', weight: 1 },
  { expression: /\b(bloquei[oa]|bloquead[oa]|suspens[oa]|retid[oa]|cancelad[oa])\b/, label: 'Há uma ameaça de bloqueio, suspensão ou retenção.', weight: 1 },
  { expression: /\b(pix|taxa|boleto|transferencia|deposito|pague)\b/, label: 'Há menção a dinheiro ou a uma cobrança.', weight: 1 },
  { expression: /\b(senha|codigo|token|dados do cartao|atualize (seus |os )?dados)\b/, label: 'A mensagem menciona dados pessoais, senha ou código.', weight: 2 },
  { expression: /\b(clique aqui|acesse (o |este )?link)\b/, label: 'Há um convite para abrir um link.', weight: 1 },
]

const institutions = [
  { name: /correios/, official: ['correios.com.br'] },
  { name: /gov[.-]?br|governo|receita-?federal/, official: ['gov.br'] },
  { name: /itau/, official: ['itau.com.br'] },
  { name: /bradesco/, official: ['bradesco.com.br', 'bradesco'] },
  { name: /banco-?do-?brasil|\bbb[.-]/, official: ['bb.com.br'] },
  { name: /caixa/, official: ['caixa.gov.br'] },
  { name: /nubank/, official: ['nubank.com.br'] },
  { name: /santander/, official: ['santander.com.br'] },
]
const shortened = ['bit.ly', 'tinyurl.com', 't.co', 'cutt.ly', 'encurtador.com.br', 'is.gd', 'shorturl.at', 'rebrand.ly']
const belongsTo = (host: string, root: string) => host === root || host.endsWith('.' + root)

export function analyze(input: string): Finding {
  const normalized = input.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const found = rules.filter(rule => rule.expression.test(normalized))
  const signals = new Set(found.map(rule => rule.label))
  let score = found.reduce((sum, rule) => sum + rule.weight, 0)
  const add = (label: string, weight: number) => {
    if (!signals.has(label)) { signals.add(label); score += weight }
  }
  const links = input.match(/https?:\/\/[^\s<>"']+|(?:[\p{L}\d-]+\.)+[\p{L}]{2,}(?:[/?#][^\s<>"']*)?/giu) ?? []
  for (const link of links) {
    try {
      const url = new URL(/^https?:\/\//i.test(link) ? link : 'https://' + link)
      const host = url.hostname.toLowerCase().replace(/\.$/, '')
      if (shortened.some(domain => belongsTo(host, domain))) add('O link é encurtado e esconde o endereço de destino.', 2)
      const label = decodeURIComponent(url.pathname).toLowerCase()
      if (url.username || institutions.some(org => org.name.test(host + '/' + label + '/' + url.username) && !org.official.some(domain => belongsTo(host, domain)))) {
        add('O endereço pode imitar um serviço conhecido ou esconder o destino real.', 3)
      }
    } catch { add('O endereço está incompleto ou tem um formato incomum.', 1) }
  }
  return { level: score >= 3 ? 'high' : score ? 'medium' : 'low', signals: [...signals] }
}

export type Answer = 'Sim' | 'Não' | 'Não tenho certeza'
export function guidedRisk(answers: Answer[], critical?: number): Risk {
  const yes = answers.filter(answer => answer === 'Sim').length
  if (yes >= 2 || (critical !== undefined && answers[critical] === 'Sim')) return 'high'
  return yes || answers.includes('Não tenho certeza') ? 'medium' : 'low'
}
