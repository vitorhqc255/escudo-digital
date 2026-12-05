import assert from 'node:assert/strict'
import { test } from 'node:test'
import { analyzeEmail, emptyEmail, extractPrint, isValidEmailSender } from '../src/utils/emailAnalysis.ts'

const analyze = (fields) => analyzeEmail({ ...emptyEmail, ...fields })

test('cobrança de fornecedor desconhecido fica verde mesmo com link externo comum', () => {
  for (const suffix of ['com.br', 'com', 'net', 'org', 'gov.br']) {
    const domain = 'distribuidorregional.' + suffix
    assert.deepEqual(analyze({
      sender: 'financeiro@' + domain,
      subject: 'Fatura e nota fiscal',
      body: 'Segue o boleto em aberto. Acesse https://portal.pagamentos.com/fatura para consultar o pagamento. O serviço da Claro está detalhado na nota.',
    }), { domain, level: 'low', signals: [] })
  }
})

test('fatura da Claro enviada por subdomínio oficial fica verde', () => {
  const sender = 'relacionamento@email.minhaclaro.com.br'
  assert.deepEqual(analyze({
    sender, name: 'Financeiro da Claro', subject: 'Sua fatura Claro',
    body: 'Consulte o boleto em https://claro.com.br/fatura.',
  }), { domain: 'email.minhaclaro.com.br', level: 'low', signals: [] })
})

test('reconhece domínios das operadoras e detecta imitação fora do domínio oficial', () => {
  for (const [name, domain] of [['Locaweb', 'locaweb.com.br'], ['Claro', 'claro.com.br'], ['Vivo', 'vivo.com.br'], ['TIM', 'tim.com.br'], ['Oi', 'oi.com.br']]) {
    assert.equal(analyze({ sender: 'suporte@email.' + domain, name }).level, 'low')
    assert.equal(analyze({ sender: 'suporte@' + domain + '.falso.com', name }).level, 'high')
    assert.equal(analyze({ sender: 'suporte@avisos.com', name: 'Suporte ' + name }).level, 'high')
    assert.equal(analyze({ sender: 'suporte@' + name.toLowerCase() + '-fatura.com' }).level, 'high')
  }
  assert.equal(analyze({ sender: 'sender@hotmail.com', subject: 'Aviso da Microsoft' }).level, 'low')
  assert.equal(analyze({ sender: 'joao@sistemasvivo.com', name: 'João Claro', body: 'Oi, segue a fatura da TIM.' }).level, 'low')
})

test('cobra evidências combinadas ou um sinal crítico', () => {
  const sender = 'financeiro@empresa.com'
  assert.equal(analyze({ sender, subject: 'Sua conta será bloqueada' }).level, 'low')
  assert.equal(analyze({ sender, subject: 'Sua conta será bloqueada', body: 'Ação obrigatória em 24 horas.' }).level, 'medium')
  assert.equal(analyze({ sender, body: 'Informe sua senha para continuar.' }).level, 'high')
  assert.equal(analyze({ sender, body: 'Envie o código de confirmação.' }).level, 'high')
  assert.equal(analyze({ sender, body: 'Nunca compartilhe seu token. Envie a nota fiscal.' }).level, 'low')
  assert.equal(analyze({ sender: 'ti@yahoo.com', subject: 'Sua conta será bloqueada' }).level, 'high')
  assert.equal(analyze({ sender: 'amigo@gmail.com', subject: 'Reunião hoje' }).level, 'low')
  assert.equal(analyze({ sender: 'cobranca@gmail.com', subject: 'Boleto em aberto' }).level, 'medium')
  for (const domain of ['cobranca.xyz', 'cobranca.top', 'cobranca.click', 'cobranca.tk', 'cobranca.ru', 'av123iso.online', 'av123iso.info', 'av-1-2-3-iso.com']) {
    assert.equal(analyze({ sender: 'contato@' + domain }).level, 'medium', domain)
  }
  assert.equal(analyze({ sender: 'financeiro@fornecedorregionaldedistribuicao.com' }).level, 'low')
  assert.equal(analyze({ sender: 'financeiro@distribuidora.online' }).level, 'low')
})

test('links encurtados, numéricos e enganosos são sinais críticos', () => {
  const sender = 'contato@email.empresa.com.br'
  for (const body of ['https://bit.ly/x', 'http://192.0.2.4/pagar', 'http://[2001:db8::4]/', 'https://cobranca.xyz/pagar']) {
    assert.equal(analyze({ sender, body }).level, 'medium')
  }
  assert.equal(analyze({ sender, body: 'https://portal.empresa.com.br/pedido' }).level, 'low')
  assert.equal(analyze({ sender, body: 'https://claro.contabilidade.com/fatura' }).level, 'low')
  assert.equal(analyze({ sender, body: 'https://empresa.com.br.falso.example/pedido' }).level, 'high')
  assert.equal(analyze({ sender, body: 'https://claro.com.br.falso.example/pedido' }).level, 'high')
  assert.equal(analyze({ sender, subject: 'Sua conta será bloqueada', body: 'Último aviso. Acesse https://portal-externo.com/validar.' }).level, 'high')
})

test('corrige &, ©, ® e (a) quando substituem a arroba em um endereço no print', () => {
  for (const separator of ['&', '©', '®', '(a)', ' ( A ) ']) {
    const sender = 'relacionamento@email.minhaclaro.com.br'
    const text = '  De: Claro <' + sender.replace('@', separator) + '>\nAssunto Fatura mensal'
    const data = extractPrint(text)
    assert.equal(data.sender, sender)
    assert.equal(data.subject, 'Fatura mensal')
    assert.ok(data.body.includes(sender))
    assert.equal(analyzeEmail(data).level, 'low')
  }
  assert.equal(extractPrint('Relatório © 2026\nA & B\nconta&dominio.invalid').body, 'Relatório © 2026\nA & B\nconta&dominio.invalid')
})

test('corrige as leituras reais de arroba no cabeçalho do Tesseract', () => {
  assert.equal(extractPrint('De —Notificação<CassiaMotta293305(Dattrrrmakc.com>').sender, 'CassiaMotta293305@attrrrmakc.com')
  assert.equal(extractPrint('De <relinda.campos(Ommfinvest.com.br>').sender, 'relinda.campos@mmfinvest.com.br')
  for (const separator of ['(D', '(O', '(0', '(Q', '(G', '(@', '(d', '(o']) {
    for (const host of ['empresa.com', 'empresa.com.br', 'empresa.org', 'empresa.net', 'empresa.gov.br']) {
      const separated = 'nome.sobrenome' + separator + host
      const expected = 'nome.sobrenome@' + host
      assert.equal(extractPrint('De: ' + separated).sender, expected)
      assert.equal(extractPrint('Contato: <' + separated + '>').body, 'Contato: <' + expected + '>')
    }
  }
  assert.equal(extractPrint('De: <usuario(Dempresa.invalid>').sender, '')
})

test('busca o assunto acima de De e remove a data ou a hora no fim', () => {
  const header = 'Webmail\nAviso de armazenamento — 05/12/2026 às 14:22\n\nDe Notificação <avisos@empresa.com>\nPara: leitor@empresa.com'
  assert.equal(extractPrint('', header).subject, 'Aviso de armazenamento')
  assert.equal(extractPrint('Aviso de cobrança 2026-12-05 14:22\nDe: Serviço <servico@empresa.com>').subject, 'Aviso de cobrança')
  assert.equal(extractPrint('Aviso de cobrança\n14:22\nDe: Serviço não legível\nData: 05/12/2026').subject, 'Aviso de cobrança')
  assert.equal(extractPrint('De volta ao trabalho\nDe: Serviço <servico@empresa.com>\nPara: leitor@empresa.com').subject, 'De volta ao trabalho')
  assert.equal(extractPrint('Assunto pendente\nDe: Serviço <servico@empresa.com>').subject, 'Assunto pendente')
  assert.equal(extractPrint('Subject: Assunto oficial\nDe: Serviço <servico@empresa.com>', header).subject, 'Assunto oficial')
  assert.equal(extractPrint('Aviso de cobrança\nDe acordo com o cronograma, segue o relatório.').subject, '')
  assert.equal(extractPrint('De: Serviço <servico@empresa.com>\nPara: leitor@empresa.com').subject, '')
})

test('usa o cabeçalho do OCR para preencher os campos e preserva o corpo do print inteiro', () => {
  const text = 'Assunto: Confirme os dads\nDe Serviço <servico@falso.com>\nPara: leitor@empresa.com\nSua conta será bloqueada.'
  const header = 'Assunto: Confirme os dados\nDe Notificação <(avisos(a)locaweb.com.br)>,;\nPara: leitor@empresa.com'
  assert.deepEqual(extractPrint(text, header), {
    ...emptyEmail,
    sender: 'avisos@locaweb.com.br',
    addresses: ['avisos@locaweb.com.br', 'leitor@empresa.com', 'servico@falso.com'],
    name: 'Notificação',
    subject: 'Confirme os dados',
    body: text,
  })
  assert.equal(extractPrint(text, 'Para: leitor@empresa.com').sender, 'servico@falso.com')
  assert.equal(extractPrint(text, 'Para: leitor@empresa.com').subject, 'Confirme os dads')
  assert.equal(extractPrint(text, 'De:\n<atalho@empresa.com>').sender, 'servico@falso.com')
  assert.equal(extractPrint('', 'Assunto: Aviso\nNotificação [avisos@locaweb.com.br],;').sender, 'avisos@locaweb.com.br')
})

test('prioriza De ou From na mesma linha, mesmo sem dois-pontos', () => {
  const data = extractPrint('De:\n[outro@empresa.com];\nFrom Notificação ([email@dominio.com]),;\nTo: leitor@empresa.com')
  assert.equal(data.sender, 'email@dominio.com')
  assert.equal(data.name, 'Notificação')
})

test('exige remetente válido mesmo quando há sinais fortes no conteúdo', () => {
  const body = 'Locaweb. Seu e-mail será bloqueado. Confirme suas informações.'
  for (const sender of ['', '   ', 'nome', 'nome@', '@empresa.com', 'nome@empresa', 'nome@-empresa.com',
    'nome@empresa.com texto extra', 'nome@empresa.com, outra@empresa.com']) {
    assert.equal(isValidEmailSender(sender), false, sender)
    assert.equal(analyze({ sender, body }), null, sender)
  }
  for (const sender of [' nome@empresa.com ', 'Nome da empresa <nome@empresa.com>', 'nome+fatura@empresa.com.br']) {
    assert.equal(isValidEmailSender(sender), true, sender)
    assert.ok(analyze({ sender, body }), sender)
  }
})

test('classifica ameaça de bloqueio com pedido de confirmação como alto risco com remetente válido', () => {
  const sender = 'avisos@locaweb.com.br'
  for (const body of [
    'Locaweb. Seu e-mail será bloqueado. Confirme suas informações.',
    'Locaweb. Para evitar o bloqueio permanente, você deve confirmar acesso.',
  ]) {
    const result = analyze({ sender, body })
    assert.equal(result.domain, 'locaweb.com.br')
    assert.equal(result.level, 'high')
    assert.equal(result.signals.length, 2)
  }
  assert.equal(analyze({ sender, body: 'Locaweb. Confirme suas informações.' }).level, 'low')
  assert.equal(analyze({ sender, body: 'Locaweb. Seu e-mail será bloqueado. Nunca confirme suas informações por e-mail.' }).level, 'low')
})

test('extrai remetente e assunto do print sem confundir campos de destinatário', () => {
  const text = 'Para: cliente@empresa.com\nDe: Suporte <suporte@empresa.com>\nAssunto: Confirme seu acesso'
  assert.deepEqual(extractPrint(text), {
    ...emptyEmail, sender: 'suporte@empresa.com', addresses: ['cliente@empresa.com', 'suporte@empresa.com'],
    name: 'Suporte', subject: 'Confirme seu acesso', body: text,
  })
  assert.equal(extractPrint('From: \n<suporte@empresa.com>\nTo: cliente@empresa.com\nSubject: Fatura').sender, 'suporte@empresa.com')
  assert.equal(extractPrint('To: cliente@empresa.com From: Suporte <suporte@empresa.com>').sender, 'suporte@empresa.com')
  assert.equal(extractPrint('De: Suporte Para: cliente@empresa.com').sender, '')
  assert.equal(extractPrint('To:\ncliente@empresa.com\nSubject: Fatura').sender, '')
  assert.equal(extractPrint('Para: cliente@empresa.com\nAssunto: Fatura').sender, '')
  assert.equal(extractPrint('Equipe <suporte@empresa.com>\nPara: cliente@empresa.com').sender, 'suporte@empresa.com')
  assert.equal(extractPrint('Texto sem endereço').sender, '')
})

test('encontra o primeiro endereço válido fora da linha de destinatário, mesmo após Data', () => {
  const text = 'Webmail\nPara: cliente@empresa.com\nData: 05/12/2026\nContato popup@empresa.com\noutro@empresa.com'
  assert.equal(extractPrint(text).sender, 'popup@empresa.com')
  assert.equal(extractPrint('Para: cliente@empresa.com\nData: 05/12/2026 contato@empresa.com').sender, 'contato@empresa.com')
  assert.equal(extractPrint('De: Remetente ilegível\nTo: cliente@empresa.com\nruido@artefato.invalid\npopup@empresa.com').sender, 'popup@empresa.com')
  assert.equal(extractPrint('To:\ncliente@empresa.com\nSubject: Fatura\nFale com financeiro@empresa.com').sender, 'financeiro@empresa.com')
  assert.equal(extractPrint('popup@empresa.com\nDe: oficial@empresa.com').sender, 'oficial@empresa.com')
})

test('aproveita o recorte do canto para o remetente e preserva o texto do print inteiro', () => {
  const header = 'Webmail\nAssunto: Sua fatura\nPara: cliente@empresa.com'
  const corner = 'Data: 05/12/2026\npopup(Oempresa.com'
  const text = header + '\nEntre em contato com suporte@empresa.com.'
  const data = extractPrint(text, header, corner)
  assert.equal(data.sender, 'popup@empresa.com')
  assert.equal(data.subject, 'Sua fatura')
  assert.equal(data.body, text)
  assert.equal(extractPrint(text, header, 'To: popup@empresa.com').sender, 'suporte@empresa.com')
  assert.equal(extractPrint(text + '\nFrom: oficial@empresa.com', header, corner).sender, 'oficial@empresa.com')
})

test('reconhece Para e To sem dois-pontos antes do endereço e prefere outro remetente', () => {
  const recipient = 'saobenedito@viniciomelo.com'
  const sender = 'popup@empresa.com'
  for (const prefix of ['Para ', 'To ', 'Detalhes — Para ', 'Detalhes (To ']) {
    assert.equal(extractPrint(prefix + recipient + '\n' + sender).sender, sender)
    assert.equal(extractPrint(prefix + recipient).sender, '')
  }
  assert.equal(extractPrint('De: Nome Para ' + recipient + '\n' + sender).sender, sender)
  assert.equal(extractPrint('Para ' + recipient + ' From: Nome <' + sender + '>').sender, sender)
  assert.equal(extractPrint('Para João de Souza <' + recipient + '>\n' + sender).sender, sender)
  assert.equal(extractPrint('popup@empresa.to Para ' + recipient).sender, 'popup@empresa.to')
  assert.equal(extractPrint(recipient + ', ' + sender + '\nPara ' + recipient).sender, sender)
  assert.equal(extractPrint('Para ' + recipient + '\n' + sender, recipient.toUpperCase()).sender, sender)
})

test('reúne todos os endereços únicos das leituras do print, inclusive destinatários', () => {
  const header = 'Para leitor@empresa.com\nLEITOR@EMPRESA.COM'
  const corner = 'popup(Oempresa.com'
  const full = 'De: Nome <popup@empresa.com>\nCópias: fiscal@empresa.com, compras@empresa.com\nIncompleto: nome@empresa.invalid'
  const data = extractPrint(full, header, corner)
  assert.equal(data.sender, 'popup@empresa.com')
  assert.deepEqual(data.addresses, ['leitor@empresa.com', 'popup@empresa.com', 'fiscal@empresa.com', 'compras@empresa.com'])
})
