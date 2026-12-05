import { Banknote, CreditCard, Package, Gift, Headset, ScanLine, ScanSearch, MessagesSquare, GraduationCap, LifeBuoy, MailSearch } from 'lucide-react'

export const modules = [
  { id: 'verificar', title: 'Verificar situação suspeita', description: 'Responda a perguntas simples para saber se uma situação pode ser golpe.', icon: ScanSearch, tone: 'blue' },
  { id: 'analisar', title: 'Analisar mensagem ou link', description: 'Cole o que você recebeu e confira se há sinais de perigo.', icon: MessagesSquare, tone: 'teal' },
  { id: 'treinar', title: 'Treinar meu olhar', description: 'Pratique com quatro exemplos e aprenda a reconhecer os sinais.', icon: GraduationCap, tone: 'purple' },
  { id: 'emergencia', title: 'Caí em um golpe, e agora?', description: 'Siga um passo a passo para proteger seu dinheiro e suas contas.', icon: LifeBuoy, tone: 'orange' },
  { id: 'email', title: 'Validar E-mail Suspeito', description: 'Confira o remetente, o texto e os links de um e-mail suspeito.', icon: MailSearch, tone: 'blue' },
] as const

export const scenarios = [
  { title: 'Parente ou amigo pedindo Pix ou dinheiro', icon: Banknote,
    questions: ['O pedido veio de um número novo ou desconhecido?', 'A pessoa insistiu para você pagar antes de falar com ela por voz?', 'O nome de quem vai receber o Pix é diferente do nome da pessoa?'],
    signs: ['O pedido veio de outro número.', 'Houve pressão para pagar antes de conversar.', 'O dinheiro vai para outra pessoa.'],
    avoid: 'Não envie dinheiro enquanto houver dúvida.', action: 'Ligue para o número que você já tinha salvo e confirme o pedido.' },
  { title: 'Mensagem de banco ou cartão bloqueado', icon: CreditCard,
    questions: ['A mensagem traz um link para liberar sua conta?', 'Pediram sua senha ou um código recebido por SMS?', 'Disseram que você perderá o acesso se não agir agora?'],
    signs: ['A mensagem direciona você a um link.', 'Pediram uma senha ou um código pessoal.', 'Houve ameaça de perda de acesso.'],
    critical: 1, avoid: 'Não informe senhas ou códigos.', action: 'Abra o aplicativo do banco pelo ícone que você costuma usar.' },
  { title: 'Correios, encomenda retida ou taxa de entrega', icon: Package,
    questions: ['Pediram uma taxa por mensagem para liberar a encomenda?', 'Enviaram um link para pagar fora do aplicativo oficial?', 'A cobrança chegou sem que você esperasse uma entrega?'],
    signs: ['Houve uma cobrança por mensagem.', 'Enviaram um link de pagamento por fora.', 'A cobrança se refere a uma entrega inesperada.'],
    avoid: 'Não pague a taxa pelo link recebido.', action: 'Confira a entrega diretamente no site ou aplicativo oficial dos Correios.' },
  { title: 'Promoção muito barata ou prêmio ganho', icon: Gift,
    questions: ['O preço está muito abaixo do normal ou o prêmio foi inesperado?', 'Pediram uma taxa ou os dados do cartão para liberar o prêmio?', 'Disseram que a oferta acaba em poucos minutos?'],
    signs: ['A oferta é fora do comum.', 'Pediram pagamento ou dados para liberar o prêmio.', 'Há pressão para decidir depressa.'],
    critical: 1, avoid: 'Não pague para receber um prêmio.', action: 'Confira se a promoção aparece na loja ou no aplicativo oficial.' },
  { title: 'Ligação de uma central ou de suporte técnico', icon: Headset,
    questions: ['A ligação chegou sem que você tivesse pedido ajuda?', 'Pediram para você instalar um aplicativo de acesso ao celular?', 'Pediram que você faça um Pix ou passe uma senha durante a ligação?'],
    signs: ['A ligação foi inesperada.', 'Pediram acesso ao seu celular.', 'Pediram dinheiro ou uma senha por telefone.'],
    critical: 1, avoid: 'Não instale aplicativos nem siga instruções durante a ligação.', action: 'Desligue e procure a empresa pelo número do cartão ou do aplicativo oficial.' },
  { title: 'Boleto, QR Code ou link de pagamento', icon: ScanLine,
    questions: ['O pagamento chegou por um contato que você não conhece?', 'O nome de quem vai receber é diferente do esperado?', 'Disseram que você precisa pagar imediatamente para evitar uma multa?'],
    signs: ['O contato que enviou a cobrança é desconhecido.', 'O nome de quem recebe é diferente do esperado.', 'Houve pressão para pagar imediatamente.'],
    avoid: 'Não confirme o pagamento com dados diferentes do combinado.', action: 'Peça a segunda via pelo canal oficial e confira o nome de quem recebe.' },
]

export const quiz = [
  { channel: 'WhatsApp', sender: 'Número desconhecido', time: '09:42', text: 'Oi mãe, troquei de número! Meu aplicativo do banco travou. Faz um Pix pra mim agora? Depois te explico.', scam: true, why: 'O número novo, a pressa e o pedido de dinheiro são sinais de golpe. Ligue para o número antigo antes de fazer qualquer Pix.' },
  { channel: 'SMS', sender: 'Entrega', time: '11:08', text: 'CORREIOS: Sua encomenda está retida. Pague a taxa hoje para liberar a entrega: correios-taxa.example/pagar', scam: true, why: 'A mensagem pressiona você a pagar por um endereço que imita os Correios. Consulte sua encomenda pelo aplicativo oficial.' },
  { channel: 'WhatsApp', sender: 'Clínica do bairro', time: '14:20', text: 'Olá! Lembramos que sua consulta está marcada para amanhã, às 10h. Para confirmar, basta responder SIM. Até amanhã!', scam: false, why: 'Neste exemplo, a clínica só confirma uma consulta marcada. Não há link, cobrança ou pedido de senha.' },
  { channel: 'SMS', sender: 'Promoções', time: '16:35', text: 'Parabéns! Você ganhou um celular na nossa promoção relâmpago. Envie os dados do cartão em até 10 minutos para retirar seu prêmio!', scam: true, why: 'O prêmio inesperado, o prazo curto e o pedido de dados do cartão são sinais de golpe.' },
]

export const emergencySteps = [
  ['Fale com seu banco agora', 'Use o aplicativo oficial ou o telefone do seu cartão. Se fez um Pix, conteste a transferência e peça o Mecanismo Especial de Devolução (MED). O banco vai analisar o caso. Se usou cartão, peça o bloqueio e conteste a compra.'],
  ['Guarde as provas', 'Tire fotos da tela das conversas e salve o comprovante do Pix, os números de telefone e os endereços dos sites envolvidos.'],
  ['Registre um boletim de ocorrência', 'Procure a Delegacia Virtual do seu estado ou vá a uma delegacia. Leve as provas e conte o que aconteceu.'],
  ['Avise quem conhece você', 'Se alguém tomou sua conta do WhatsApp, avise familiares e amigos por outro meio. Peça que ignorem pedidos de dinheiro. Ao recuperar o acesso, ative a confirmação em duas etapas nas configurações da conta.'],
]
