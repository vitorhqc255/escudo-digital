# Escudo Digital

Aplicação gratuita em português do Brasil para ajudar a reconhecer golpes em mensagens, ligações, cobranças e links. Funciona no navegador com React, Vite, TypeScript e Tailwind CSS.

## Rodar no computador

Use Node.js 22.12 ou superior e npm. Na pasta do projeto, execute:

```sh
npm install
npm run dev
```

Abra o endereço local informado pelo Vite.

## Gerar a versão de produção

```sh
npm run build
```

O comando verifica os tipos do TypeScript e gera os arquivos estáticos em `dist/`. Para conferir essa versão localmente, execute `npm run preview`. O conteúdo de `dist/` pode ser servido por uma hospedagem estática com HTTPS.

## Usar as ferramentas

- **Verificar situação suspeita** apresenta seis cenários, com três perguntas em cada um. As respostas determinam o nível de risco e as orientações. É possível voltar e mudar a resposta anterior.
- **Analisar mensagem ou link** procura sinais de pressa, ameaça, pedido de dinheiro ou dados, links encurtados e endereços que imitam instituições. A análise usa regras locais e não visita os links. Um resultado sem sinais evidentes ainda exige cuidado.
- **Treinar meu olhar** apresenta quatro mensagens fictícias, explica cada resposta e mostra a pontuação.
- **Caí em um golpe, e agora?** orienta como contatar o banco, guardar provas, registrar um boletim de ocorrência e proteger o WhatsApp. [Orientação do Banco Central sobre Pix](https://www.bcb.gov.br/meubc/faqs/p/vitima-fez-um-pix-e-caiu-em-um-golpe).
- **Validar E-mail Suspeito** recebe dados colados ou prints em PNG, JPG e WEBP. O Tesseract lê os prints no navegador com o modelo em português incluído na aplicação. Revise o remetente e o assunto preenchidos antes de analisar.

## Testes

Execute `npm test` para verificar as regras de risco e o preenchimento dos campos a partir do texto de um print.

## Acessibilidade e privacidade

A barra superior permite escolher o tamanho da letra, alternar o tema e ouvir o conteúdo ou parar a leitura. A voz em português depende dos recursos de fala disponíveis no navegador e no sistema. O resultado de risco combina cor, ícone e texto. Os controles funcionam por teclado.

A aplicação dispensa conta e servidor de análise. As mensagens, as respostas e a pontuação ficam somente na memória da tela em uso. O armazenamento local guarda apenas o tema e o tamanho da letra.

Em celulares compatíveis, abra a aplicação por HTTPS e use **Adicionar à tela inicial** no menu de compartilhamento ou no menu do navegador.

## Organização

- `src/components/` contém controles de acessibilidade, apresentação das telas e resultados.
- `src/data/` reúne perguntas, exemplos e orientações.
- `src/utils/` contém a análise de texto e o cálculo de risco.
- `src/views/` contém a página inicial e os quatro módulos.
- `public/` contém o manifesto da aplicação e seus ícones.

## Licença

Software livre sob a [GNU General Public License v3.0](LICENSE).
