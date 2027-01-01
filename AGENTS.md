# AGENTS.md — Direcciones

Diretrizes obrigatórias para qualquer agente que leia, crie ou modifique código neste repositório. Leia este documento antes de qualquer tarefa.

## 0. Prioridades

Em caso de conflito entre regras, siga a de maior prioridade e pergunte ao usuário antes de prosseguir.

1. LGPD e segurança
2. Funcionamento offline e acessibilidade
3. Desempenho em dispositivos móveis
4. Qualidade (TDD, DDD, SRP, Biome)
5. Experiência semelhante a aplicativo nativo

## 1. Documentação oficial e versões

- Antes de implementar qualquer recurso, consulte a documentação oficial da tecnologia envolvida (site oficial, changelog, guia de migração). Não implemente com base apenas na memória ou em exemplos de terceiros.
- Instale sempre a versão estável mais recente de cada dependência que seja compatível com as demais. Verifique peer dependencies e a matriz de compatibilidade na documentação oficial antes de atualizar.
- Não fixe versões manualmente sem justificativa registrada.
- Registre, no commit ou PR, a versão escolhida e o link da documentação consultada em decisões técnicas relevantes.
- Se a documentação oficial não cobrir o caso, pergunte ao usuário.

## 2. Stack

- **Runtime**: Bun. Nunca use `npm`, `npx`, `node`, `yarn` ou `pnpm` para instalar, rodar ou gerenciar o projeto. Use `bun` e `bunx`.
- **Lockfile**: `bun.lock` é o único oficial. Nunca gere ou comite `package-lock.json`, `yarn.lock` ou `pnpm-lock.yaml`.
- **Framework**: Next.js (App Router, Server Actions, Turbopack), na versão estável mais recente compatível.
- **Estilo e UI**: Tailwind CSS, Radix UI e shadcn/ui. Não adicione novas bibliotecas de UI sem justificativa.
- **Validação**: Zod em todas as fronteiras de entrada.
- **Qualidade**: Biome faz lint, formatação e organização de imports. Proibido adicionar ESLint, Prettier ou `eslint.config.*`.
- **Testes**: `bun test` para unidade e integração. Playwright para E2E em viewport móvel. Verifique a documentação oficial de cada um.
- **PWA**: Serwist, com integração conforme a documentação oficial para App Router.
- **Mapas**: Mapbox, sempre carregado sob demanda.
- **Banco e ORM**: Prisma com PostgreSQL. A estratégia de sincronização offline depende da seção 9.
- **Armazenamento de arquivos**: Cloudflare R2, somente com URLs pré-assinadas.

## 3. LGPD (prioridade máxima)

- **Minimização**: colete apenas os dados estritamente necessários para a finalidade declarada. Dados sensíveis (art. 5º, II) só podem ser tratados com base legal específica e após consulta ao usuário.
- **Base legal e finalidade**: cada tratamento de dado pessoal deve ter base legal e finalidade documentadas no `domain` da feature correspondente.
- **Consentimento**: quando for a base legal aplicável, deve ser explícito, granular e revogável. Mostre a tela de consentimento antes de qualquer coleta.
- **Direitos do titular** (art. 18): acesso, correção, anonimização, bloqueio, eliminação, portabilidade, informação sobre compartilhamento e revogação do consentimento. Cada direito precisa de caso de uso implementado e testado.
- **Retenção**: defina prazo para cada dado. Implemente rotina de eliminação. Não mantenha dados após o cumprimento da finalidade, salvo obrigação legal.
- **Transferência internacional** (art. 33): avalie cada serviço terceiro (R2, Mapbox, hospedagem, analytics). Pergunte ao usuário antes de adicionar qualquer serviço novo que trate dados pessoais.
- **Logs e telemetria**: nunca registre dados pessoais, tokens, e-mails, CPF ou coordenadas precisas. Mascare antes de logar.
- **Localização**: trate a geolocalização como dado pessoal. Solicite permissão, colete apenas quando necessário e com a menor precisão suficiente.
- **Incidentes**: mantenha procedimento de comunicação à ANPD e aos titulares, com registro de incidentes.
- **Encarregado e política de privacidade**: a política deve estar disponível offline, em cache.
- **Dados no dispositivo**: dados pessoais armazenados localmente (IndexedDB, Cache Storage) devem ser criptografados quando sensíveis e apagados no logout.

## 4. Segurança

- **Autorização**: toda Server Action valida sessão e permissão via `lib/autorize.ts`. O `RoleGuard` no cliente serve apenas para UX.
- **Zod**: valide TODA entrada antes de persistir ou processar. Isso inclui parâmetros de rota, query strings, `FormData`, headers, corpo de webhooks e dados da fila offline ao sincronizar.
- **Confiança no cliente**: nunca confie em IDs, slugs ou roles vindos do cliente sem revalidar no servidor e checar a posse do recurso.
- **Prevenção de XSS**: nunca use `dangerouslySetInnerHTML` com conteúdo não confiável. Se HTML for indispensável, sanitize com biblioteca validada na documentação oficial. Valide URLs com Zod e aceite apenas `http:` e `https:`. Nunca use `eval` ou `new Function`.
- **Prevenção de SQL injection**: use apenas a API tipada do Prisma. Proibido usar `$queryRawUnsafe` ou concatenar input em SQL. Se for necessário SQL bruto, use `$queryRaw` com template literal parametrizado.
- **Headers e sessão**: configure Content Security Policy restritiva. Cookies de sessão devem ser `httpOnly`, `Secure` e `SameSite`. Nunca guarde tokens em `localStorage`.
- **Uploads**: use URLs pré-assinadas. Valide tamanho e tipo no servidor pelo MIME real, não apenas pela extensão. Comprima e converta HEIC→JPEG no cliente quando possível.
- **Rate limiting** em Server Actions sensíveis (login, envio de formulários, uploads).
- **Segredos**: `.env` é proibido para leitura. Nunca exponha secrets em código, logs, console ou respostas. `NEXT_PUBLIC_*` é público por definição; demais variáveis ficam somente no servidor.

## 5. Arquitetura: DDD e SRP

```
features/<feature>/
  ├─ domain/        # Entidades, regras de negócio, schemas Zod, constantes, tipos de domínio
  ├─ application/   # Use cases, Server Actions, serviços de aplicação (orquestração)
  ├─ infrastructure/# Persistência e integrações externas da feature
  ├─ ui/            # Componentes e telas React
  ├─ hooks/         # Hooks de cliente da feature
  ├─ utils/         # Funções puras auxiliares
  └─ types/         # Tipos de fronteira (DTOs)
```

- **Contextos**: `features/` (addresses, agenda, cards, map, surveys, invitations, user, navigation), `domains/` (auth, member, organization), `infrastructure/` (auth, storage R2), `server/`, `lib/`, `prisma/`.
- **Fluxo unidirecional**: UI → Server Action → Application → Domain/Infrastructure → Prisma → PostgreSQL.
- **Dependências apontam para dentro**: `ui` → `application` → `domain`. A camada `domain` não depende de React, Next.js, Prisma ou qualquer biblioteca de infraestrutura.
- **Responsabilidade única (SRP)**: cada arquivo, função, componente ou use case tem uma única responsabilidade. Se precisar usar "e" para descrever o que ele faz, divida-o.
- **Componentes de UI** não contêm regra de negócio, chamadas de dados nem formatação complexa.
- **Use cases** têm nome de ação clara, como `CriarEndereco` ou `RegistrarConsentimento`.
- **Imports**: nunca importe `lib/prisma` fora de `application`, `infrastructure` ou `server`.
- **Mutações**: somente via Server Actions tipadas. Rotas de API são permitidas apenas para webhooks externos, com validação de assinatura.

## 6. TDD

- **Ciclo obrigatório**: teste falhando (red), implementação mínima (green), refatoração (refactor). Para toda funcionalidade nova ou correção de bug, escreva o teste antes.
- **Ordem de implementação**: `domain` (regras e schemas Zod), `application` (use cases com repositórios fake), `infrastructure` (integração), `ui` (componentes), e por último E2E mobile dos fluxos críticos.
- **Schemas Zod** devem ter testes para casos válidos e inválidos, incluindo payloads maliciosos (XSS, SQL injection, tamanhos excessivos, tipos errados).
- **Testes de LGPD**: consentimento, direitos do titular e eliminação de dados têm suíte própria.
- **Cobertura**: meta a definir com o usuário. Sugestão: 90% em `domain` e `application`.
- **Pronto para merge**: nenhum teste falhando, `bun run lint` e `bun run typecheck` sem erros.

## 7. Mobile-first e desempenho

- **Público**: 98% mobile (iPhone, Motorola Moto G, Samsung Galaxy S), densidade média de ~420 dpi, conexões lentas e instáveis. Assuma sempre rede lenta.
- **Ordem de trabalho**: desenhe e teste primeiro em 360×800 (Moto G) e 390×844 (iPhone). Depois adapte com breakpoints `md`, `lg` e `xl` até 1920px ou mais.
- **Orçamento de performance** (valores de referência, confirmar com o usuário):
  - JavaScript inicial pequeno, com limite em kB gzip definido no projeto.
  - LCP abaixo de 2,5 s em 4G lento.
  - INP abaixo de 200 ms.
  - CLS abaixo de 0,1.
- **Server Components por padrão**. Use `"use client"` apenas nas folhas da árvore que precisam de interatividade.
- **Mínimo de `"use client"` (regra obrigatória)**: aplique `"use client"` somente em componentes-folha que realmente dependem de estado, efeitos, eventos do navegador ou APIs de cliente (botões interativos, inputs controlados, modais, acordeões, menus, copiar para a área de transferência). Páginas, layouts, listas, cards, tabelas, gráficos, badges e blocos de dados permanecem Server Components. Prefira links, formulários `GET` com `searchParams` e Server Actions para filtros, busca, abas e navegação, evitando estado no cliente. Isole a interatividade em ilhas pequenas e passe apenas dados serializáveis para elas; nunca mova uma árvore inteira para o cliente só para usar um botão.
- **Lazy loading**: Mapbox, editores, câmera e gráficos carregam sob demanda.
- **Imagens**: use `next/image` com tamanhos responsivos, formatos modernos (AVIF/WebP) e placeholders. Imagens do R2 devem ter cache agressivo.
- **Fontes**: subset, `font-display: swap` e self-host.
- **Dependências**: meça o impacto no bundle antes de adicionar qualquer biblioteca.
- **Listas longas**: use paginação por cursor ou virtualização.
- **Prefetch**: apenas para rotas com alta probabilidade de navegação.

## 8. Experiência de aplicativo nativo

- **Layout app-shell**: barra de navegação inferior fixa com até 5 itens e cabeçalho compacto. Telas de navegação usam scroll interno, não scroll da página inteira.
- **Toque**: alvos de no mínimo 44×44px, com 8px de espaçamento entre eles. Nenhuma funcionalidade pode depender exclusivamente de hover.
- **Transições**: animações leves de 60fps, animando somente `transform` e `opacity`. Use View Transitions quando suportado, com fallback sem animação.
- **Gestos**: swipe para voltar quando fizer sentido. Use `overscroll-behavior: contain` nos contêineres com scroll.
- **Feedback tátil**: estado visual de pressionado em todos os botões. Use `navigator.vibrate` quando suportado.
- **Modais**: use bottom sheets em mobile.
- **Carregamento**: use skeletons no lugar de spinners. Toda tela precisa de estados vazio, carregando e erro.
- **Safe areas**: use `env(safe-area-inset-*)` e `viewport-fit=cover`.
- **Tema**: modo escuro via `next-themes`, respeitando `prefers-color-scheme`.
- **Acessibilidade (WCAG 2.2 AA)**: contraste mínimo 4,5:1, labels em todos os campos, foco visível, navegação completa por teclado no desktop, atributos ARIA corretos, respeito a `prefers-reduced-motion` e textos escaláveis até 200%.
- **Desktop**: sidebar a partir de `lg`, usando a mesma base de componentes do mobile.

## 9. PWA e offline

- **Manifest**: `display: standalone`, ícones 192 e 512 px (incluindo maskable), `theme_color` e splash screens para iOS.
- **Service worker** com Serwist, conforme a documentação oficial:
  - App shell em precache.
  - Imagens do R2 em cache-first, com limite de entradas e validade.
  - Tiles do Mapbox com limite de tamanho.
  - Dados da API em stale-while-revalidate ou network-first com fallback offline.
- **Página offline** dedicada. As telas que já foram carregadas devem funcionar com dados em cache.
- **Escritas offline**: use fila local (outbox) com validação Zod, chave de idempotência, retentativa com backoff exponencial e regra de resolução de conflitos definida por domínio. Nunca descarte dados do usuário. Mostre claramente quando algo está pendente ou foi enviado.
- **Dados pessoais em cache**: criptografados quando sensíveis e removidos no logout, conforme a seção 3.
- **Atualizações**: avise sobre nova versão sem recarregar a tela durante o uso.
- **Instalação**: mostre o prompt de instalação apenas em momento contextual, nunca logo na abertura.
- **Testes**: cubra o comportamento offline com Playwright, usando contexto offline.

## 10. Comandos padrão

| Comando | Descrição |
| --- | --- |
| `bun install` | Instala dependências e gera `bun.lock` |
| `bun run dev` | Servidor de desenvolvimento (Turbopack) |
| `bun run build` | Build de produção |
| `bun run start` | Servidor de produção |
| `bun run lint` | Biome check (lint e formatação) |
| `bun run lint:fix` | Biome check com correção automática |
| `bun run typecheck` | `tsc --noEmit` |
| `bun test` | Testes de unidade e integração |
| `bunx prisma generate` | Regenera o cliente Prisma |
| `bunx prisma migrate dev` | Cria e aplica migração |
| `bunx prisma migrate deploy` | Aplica migrações em ambiente novo |
| `bunx prisma studio` | Interface do banco |

Se algum script não existir no `package.json`, crie-o ou pergunte ao usuário antes de assumir que ele existe.

## 11. Restrições de ambiente

- **Nunca acesse a unidade `C:`** do sistema.
- **Nunca leia `.env`**.
- **Nunca gere nem leia lockfiles** de npm, yarn ou pnpm.
- **Ações destrutivas** (apagar dados, migrações que removem colunas, force push, reset de branch) exigem confirmação explícita do usuário.
- Qualquer decisão não coberta por este documento deve ser perguntada ao usuário antes de executar.

## 12. Definição de pronto

- Testes escritos antes da implementação e passando.
- `bun run lint` e `bun run typecheck` sem erros.
- Zod em todas as entradas e autorização validada no servidor.
- Impacto na LGPD avaliado: dados coletados, finalidade, base legal e retenção.
- Funciona em viewport de 360px e, quando aplicável, offline.
- Versões e documentação oficial consultadas e registradas.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
