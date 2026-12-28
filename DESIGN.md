---
name: Direcciones_V3
description: Design system mobile-first e PWA para gerenciamento de endereços em congregações. Acento único #ff6828, fundos claros e escuros neutros, tipografia Atkinson Hyperlegible Next, WCAG 2.2 AA, suporte pt-BR e es.
colors:
  brand: "#ff6828"
  brand-on: "#000000"
  background-light: "#ffffff"
  background-dark: "#000000"
  surface-light: "#f4f4f4"
  surface-dark: "#111111"
  surface-raised-light: "#ffffff"
  surface-raised-dark: "#1a1a1a"
  text-light: "#000000"
  text-muted-light: "#595959"
  text-dark: "#ffffff"
  text-muted-dark: "#a6a6a6"
  input-border-light: "#767676"
  input-border-dark: "#8c8c8c"
  focus-light: "#000000"
  focus-dark: "#ff6828"
typography:
  display:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 800
    lineHeight: 1.15
  title:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
  heading:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.3
  caption:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
  mono:
    fontFamily: "Atkinson Hyperlegible Mono, ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  sheet: "28px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.brand-on}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    height: "52px"
    padding: "12px 20px"
  button-secondary:
    backgroundColor: "{colors.background-light}"
    textColor: "{colors.text-light}"
    rounded: "{rounded.md}"
    height: "52px"
    padding: "12px 20px"
  input-default:
    backgroundColor: "{colors.background-light}"
    textColor: "{colors.text-light}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    height: "52px"
    padding: "12px 16px"
  card-surface:
    backgroundColor: "{colors.surface-raised-light}"
    textColor: "{colors.text-light}"
    rounded: "{rounded.lg}"
    padding: "16px"
  tab-bar:
    backgroundColor: "{colors.background-light}"
    textColor: "{colors.text-light}"
    height: "64px"
---

# Design System: Direcciones_V3

## Overview

O Direcciones_V3 é um app **mobile-first**, instalável como PWA, que deve parecer um aplicativo nativo. A direção visual é editorial e utilitária: títulos grandes e fortes, espaço generoso, contraste alto e **um único acento, `#ff6828`**, usado apenas onde o usuário precisa agir ou saber onde está.

O fundo claro é branco (`#ffffff`) e o escuro é preto (`#000000`). A hierarquia vem de tamanho, peso e espaço, não de cores extras. O objetivo é que qualquer pessoa, inclusive quem tem pouca familiaridade com tecnologia ou baixa visão, entenda a tela em poucos segundos.

**Características principais:**
- Um acento só. `#ff6828` não é decoração: marca ações primárias, a aba ativa e o item selecionado.
- Fundos neutros puros, sem tons quentes ou frios.
- Tipografia de alta legibilidade, pensada para leitura em movimento e em tela pequena.
- Navegação inferior fixa com rótulos visíveis, como em apps nativos.
- Interações com resposta imediata, feedback tátil e transições que respeitam a preferência de movimento reduzido.
- Layout adaptado do celular para o desktop, sem perder a base mobile.

## Colors

### Acento

- **Laranja Direcciones (`#ff6828`)**: único acento. Usado em botões primários, aba ativa, item selecionado, indicador de foco no modo escuro e destaque da data de hoje.
- **Texto sobre laranja** é sempre preto (`#000000`), com contraste de cerca de 7,3:1. Texto branco sobre laranja não é permitido.
- **Laranja nunca é usado como texto sobre fundo branco**, pois o contraste fica em cerca de 2,9:1, abaixo do mínimo de 4,5:1 do WCAG. Em fundo branco, o laranja só aparece como preenchimento, nunca como texto ou contorno fino.

### Neutros

| Token | Claro | Escuro | Uso |
| --- | --- | --- | --- |
| Fundo | `#ffffff` | `#000000` | Fundo de página |
| Superfície | `#f4f4f4` | `#111111` | Áreas de agrupamento |
| Superfície elevada | `#ffffff` com contorno | `#1a1a1a` | Cards e folhas (sheets) |
| Texto principal | `#000000` (21:1) | `#ffffff` (21:1) | Títulos e corpo |
| Texto secundário | `#595959` (7:1) | `#a6a6a6` (8,6:1) | Legendas e metadados |
| Borda de campo | `#767676` (4,5:1) | `#8c8c8c` (6,2:1) | Contorno de inputs |
| Foco | `#000000` | `#ff6828` | Anel de foco visível |

### Estados sem cores extras

Como o projeto usa apenas o acento, os estados são comunicados por **forma, ícone e texto**, nunca só por cor.

- **Sucesso, pendente e erro**: ícone + texto + forma diferente. Por exemplo, "Confirmado" com check, "Pendente" com relógio, "Erro" com alerta.
- **Ação destrutiva**: botão com contorno preto (ou branco no escuro), ícone de lixeira e confirmação em folha separada.
- **Pins do mapa** (levantamento):
  - **Pendente**: círculo com contorno sólido.
  - **Sugerido**: círculo com contorno tracejado.
  - **Confirmado**: círculo preenchido com ícone de check.
  - **Cancelado**: círculo com ícone de X e texto riscado na legenda.
  - **Selecionado**: círculo laranja com anel externo.

### Regras de cor

**The One Accent Rule.** `#ff6828` é a única cor cromática do sistema. Qualquer nova cor exige aprovação explícita do time de produto.

**The Contrast Rule.** Todo texto deve ter no mínimo 4,5:1 com o fundo. Textos grandes (a partir de 24px ou 19px em negrito) devem ter no mínimo 3:1. Elementos gráficos necessários para entender a interface devem ter no mínimo 3:1.

## Typography

**Fonte principal:** Atkinson Hyperlegible Next, uma fonte gratuita e de código aberto (licença SIL OFL 1.1), criada para aumentar a legibilidade para pessoas com baixa visão. Ela tem 7 pesos (ExtraLight a ExtraBold), versões itálicas e suporte a mais de 150 idiomas, incluindo português e espanhol. Recomendo a versão variável para reduzir o número de arquivos carregados.

**Fonte de dados técnicos:** Atkinson Hyperlegible Mono, com caracteres de largura fixa, usada apenas para códigos, coordenadas e números de registro.

**Caráter:** letras bem distintas (como `1`, `l` e `I`, ou `O` e `0`), contornos abertos e espaçamento generoso. Não use letras espaçadas nem caixa alta em textos longos.

### Hierarquia

- **Display** (800, 2.5rem, 1.15): títulos de tela inicial e telas de boas-vindas.
- **Title** (700, 1.5rem, 1.25): título de página, equivalente ao "large title" nativo.
- **Heading** (700, 1.25rem, 1.3): subtítulos e títulos de card.
- **Body** (400, 1rem, 1.5): texto principal. Nunca menor que 16px.
- **Label** (600, 0.875rem, 1.3): rótulos de campo, abas e botões secundários.
- **Caption** (500, 0.75rem, 1.4): metadados. Nunca menor que 12px.
- **Mono** (400, 0.875rem, 1.5): dados técnicos.

**Regras de leitura:**
- Linha de texto com 45 a 75 caracteres.
- Entre parágrafos, espaço igual a 1 linha.
- Sem itálico em blocos de texto longos.
- Espanhol tem cerca de 20 a 30% mais caracteres que o português. Todo layout deve acomodar textos mais longos sem cortar ou sobrepor conteúdo.

## Layout

**Mobile-first:** tela base de 360 a 430px de largura, com margens laterais de 16px. Em telas maiores, as margens crescem para 24px no `sm`, 32px no `md` e o conteúdo é limitado a 1200px no `xl`.

**Estrutura do app (app-shell):**
- **Cabeçalho** compacto com título grande, que encolhe ao rolar.
- **Conteúdo** com rolagem interna nas telas principais. A página inteira não rola nas telas de navegação.
- **Barra inferior** fixa com até 5 abas, em todas as telas principais.

**Desktop:** a barra inferior vira barra lateral a partir de `lg`. A mesma base de componentes é usada nos dois formatos.

**Ritmo:** grade de 4px. Espaçamentos entre blocos de 16 ou 24px. Espaçamento interno de cards de 16px.

**Áreas seguras:** todos os elementos fixos respeitam `env(safe-area-inset-*)` e `viewport-fit=cover`.

## Elevation & Depth

Sistema plano. Profundidade vem de contraste de superfície e de camadas com fundo escurecido, não de sombra.

- **Repouso**: sem sombra. Cards usam superfície ou contorno.
- **Folhas (sheets) e menus**: sombra leve e overlay preto a 50%.
- **Feedback de pressão**: escala de 0,97 e leve redução de opacidade, em até 120 ms.

**The Flat-By-Default Rule.** Sem sombra decorativa. Se o contraste entre superfícies não basta para separar os elementos, aumente o contraste do contorno.

## Shapes

- **Botões e campos**: `rounded-md` (12px).
- **Cards**: `rounded-lg` (16px).
- **Folhas (bottom sheets)**: `rounded-sheet` (28px) apenas nas bordas superiores.
- **Chips e badges**: `rounded-full`.
- **Pins do mapa**: circulares, com contorno de 2px.

## Components

### Botões
- **Primário**: fundo `#ff6828`, texto preto, altura de 52px. Uma tela deve ter no máximo um botão primário visível.
- **Secundário**: fundo transparente, contorno de 2px na cor do texto, mesma altura.
- **Texto (ghost)**: apenas para ações de baixa importância. Área de toque mínima de 44×44px, mesmo que o texto seja menor.
- **Destrutivo**: contorno preto ou branco, ícone e texto explícito, confirmação obrigatória.

### Campos
- Altura de 52px, fonte de 16px (evita zoom automático no iOS).
- Rótulo sempre visível acima do campo. Placeholder nunca substitui o rótulo.
- Erro com ícone, texto descritivo e foco no primeiro campo com problema.
- Campos de data e hora usam seletores nativos quando disponíveis.

### Barra inferior
- Altura de 64px mais a área segura do sistema.
- Ícone de 24px com rótulo de 12px ou 14px, sempre visível. Nunca usar apenas ícone.
- Aba ativa: ícone e rótulo em `#000000` no claro e `#ff6828` no escuro, com indicador preenchido atrás do ícone.

### Cards
- Fundo de superfície, contorno sutil, raio de 16px e padding de 16px.
- Título em Heading, metadados em Caption.
- Toda o card é área de toque, com feedback de pressão.

### Chips de status
- Ícone + texto + forma (ver Colors). Altura mínima de 32px.

### Folhas (bottom sheets)
- Usadas para filtros, confirmações e formulários curtos.
- Arrastável para fechar, com botão de fechar visível para quem não usa gestos.

### Feedback
- **Carregamento**: skeletons com contraste suficiente. Nunca apenas spinner em telas inteiras.
- **Vazio**: ícone, título e um próximo passo.
- **Offline**: faixa discreta no topo com ícone e texto indicando que os dados em cache estão sendo mostrados e quantas alterações aguardam envio.

### Mapa
- Controles com área de toque de 44px.
- Toda ação feita por arraste também tem alternativa por toque (WCAG 2.5.7).
- Pins seguem as formas descritas em Colors.

## Motion

- Transições de tela em 200 a 300ms, com deslize lateral no mobile e fade no desktop.
- Animações apenas de `transform` e `opacity`, para manter 60fps em aparelhos de entrada.
- Respeitar `prefers-reduced-motion`: sem deslize, apenas troca instantânea ou fade curto.
- Feedback tátil com `navigator.vibrate` quando suportado, em ações confirmadas.

## Accessibility (WCAG 2.2 AA)

- **Contraste**: textos e elementos conforme as tabelas de Colors.
- **Alvos de toque**: mínimo de 44×44px, com 8px entre alvos adjacentes (WCAG 2.5.8 e recomendação AAA).
- **Foco**: anel visível em todos os controles, com contraste mínimo de 3:1. No claro, anel preto de 2px com deslocamento. No escuro, anel laranja.
- **Foco não obstruído** por barra inferior ou cabeçalho fixos (WCAG 2.4.11).
- **Gestos**: toda ação que depende de arraste ou gesto complexo tem alternativa por toque (WCAG 2.5.7).
- **Autenticação**: login via Google OAuth ou convite, sem testes cognitivos como digitar códigos de memória (WCAG 3.3.8).
- **Entrada redundante**: não pedir de novo dados já informados na mesma sessão (WCAG 3.3.7).
- **Texto escalável**: layout funciona com fonte até 200%, sem cortes.
- **Idioma**: `lang` correto em cada página (`pt-BR` ou `es`) e troca de idioma disponível em todas as telas.
- **Leitores de tela**: rótulos ARIA em ícones, ordem de leitura coerente com a visual e anúncios de mudança de estado.

## Responsive e Dark Mode

- **Claro**: fundo `#ffffff`, texto preto, acento como preenchimento.
- **Escuro**: fundo `#000000`, texto branco, acento também em texto e foco.
- **Automático**: segue `prefers-color-scheme`, com alternância manual visível nas configurações.
- Imagens e fotos de endereço ganham leve escurecimento no escuro, para não ofuscar a interface.

## Do's and Don'ts

### Do:
- Use `#ff6828` apenas para ação primária, estado ativo e foco no escuro.
- Use texto preto sobre laranja.
- Use rótulos visíveis em toda navegação.
- Use um botão primário por tela.
- Use Atkinson Hyperlegible Next em todo o app, com pesos para criar hierarquia.
- Teste cada tela em 360px, com fonte em 200% e com o texto em espanhol.
- Carregue a fonte em subconjuntos (latim e latim estendido) para manter o app leve.

### Don't:
- Não use laranja como texto sobre fundo branco.
- Não use texto branco sobre laranja.
- Não use cores extras para status: o estado precisa de ícone e texto.
- Não use sombras decorativas.
- Não use placeholder como rótulo.
- Não use ícones sem rótulo na navegação principal.
- Não anime propriedades de layout (largura, altura, margem).
- Não coloque texto em caixa alta longo nem com espaçamento entre letras.

