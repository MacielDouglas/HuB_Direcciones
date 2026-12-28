# Product

<!-- impeccable:product-schema 1 -->

## Plataforma

PWA instalável, mobile-first, funcional offline. A versão desktop é uma adaptação responsiva da mesma base, não o alvo principal.

## Usuários

Membros de uma congregação (organização religiosa), seus líderes e, indiretamente, os moradores dos endereços cadastrados.

- **Líderes (owner/admin)**: organizam o trabalho de campo. Cadastram endereços, criam cards atribuídos a membros, agendam eventos, gerenciam territórios, confirmam exclusões e convidam novos membros.
- **Membros**: executam o trabalho de campo. Visualizam seus cards, registram endereços visitados, marcam pins no levantamento e acompanham a agenda.
- **Titulares de dados fora do app**: moradores dos endereços cadastrados. Não usam a plataforma, mas têm direitos garantidos pela LGPD.

O uso acontece principalmente em campo, fora do escritório, pelo celular.

## Propósito do produto

Plataforma multi-tenant para registro, distribuição e acompanhamento de endereços dentro de organizações (congregações). Cada organização opera em contexto isolado. Membros cadastram endereços com GPS e fotos, recebem listas curadas (cards) e contribuem com um levantamento de campo compartilhado.

**Sucesso** é o membro em campo encontrar o endereço certo, com a rota certa, mesmo com conexão ruim, sem que dados pessoais além do necessário sejam coletados ou expostos.

## Posicionamento

Trabalho de campo compartilhado. A organização registra endereços, distribui o trabalho em cards atribuídos, planeja rotas no mapa e mantém um levantamento colaborativo, em vez de planilhas espalhadas ou mapas pessoais não sincronizados.

## Contexto de operação

- Cerca de **98% do uso é mobile** (iPhone, Motorola Moto G, Samsung Galaxy S, densidade média de ~420 dpi), com conexões frequentemente lentas e instáveis.
- Captura de GPS no dispositivo, fotos de endereço, consulta de rota no mapa Mapbox e marcação de pins de visita.
- O app precisa abrir rápido em rede lenta e continuar útil sem conexão: telas já visitadas, cards atribuídos, rota em cache e fila de registros pendentes.
- Tiles do mapa e imagens em cache devem respeitar os termos oficiais do Mapbox e as regras de validade e tamanho definidas pelo projeto.
- O modo escuro segue a preferência do sistema, com alternância manual.

## Capacidades

### Endereços

- CRUD com rua, número, complemento, bairro, cidade, tipo, GPS, fotos e observações.
- Fotos passam por compressão e conversão HEIC→JPEG no cliente.
- Metadados EXIF são lidos somente para sugerir localização, com consentimento, e removidos antes de qualquer armazenamento.
- Exclusão em dois passos: membro sinaliza, admin confirma.

### Cards

- Listas ordenadas de endereços criadas por admin e atribuídas a membros, com camada de rota no mapa.
- Reatribuíveis e revogáveis. Ao revogar, o membro perde o acesso aos dados do card no app e no cache offline.

### Mapa

- Mapbox GL com pin da localização do usuário, seleção de GPS, marcadores de card e rota.
- Carregado sob demanda para não pesar a primeira abertura.

### Agenda

- Calendário mensal com eventos: data, hora, condutor, saída, tipo, território e informações.
- Criação, edição e exclusão restritas a admin.
- Exportação em PDF gerada no cliente, sem envio de dados a terceiros.

### Levantamento (survey)

- Mapa colaborativo de pins com status: pendente, sugerido, confirmado ou cancelado.
- Cada pin tem autor, data e histórico de alterações.

### Convites

- Tokens de uso único via link `/join/[token]`, com prazo de validade.
- Tokens nunca aparecem em logs ou URLs de analytics.
- Novo usuário entra via Google OAuth como member.

### Perfis e multi-tenant

- Papéis owner, admin e member, com escopo por organização.
- Isolamento de dados por organização, com roteamento por slug.
- Permissão validada no servidor em toda Server Action.

### Idiomas

- Português (Brasil) como padrão e espanhol.
- O usuário escolhe o idioma preferido.
- Datas, números e mensagens de validação seguem o idioma escolhido.

### Modo offline e sincronização

- Fila local de escritas com validação, identificador de idempotência e retentativa.
- O usuário vê claramente o que está pendente, enviado ou com erro.
- Conflitos são resolvidos por regra definida para cada tipo de dado. Nenhum registro é descartado em silêncio.

## Dados pessoais e LGPD

A LGPD é a prioridade do produto. Os pontos abaixo devem orientar cada funcionalidade.

- **Filiação religiosa é dado sensível** (art. 5º, II). Antes de tratar essa informação, é preciso definir base legal, consentimento explícito quando aplicável e a menor quantidade possível de dados.
- **Moradores são titulares.** Armazene apenas dados do endereço necessários à finalidade. Não registre nomes de moradores sem necessidade e sem base legal. Ofereça canal para pedidos de eliminação e oposição, operado pelos admins.
- **Localização**: a permissão de GPS é pedida no momento do uso. O app não rastreia o membro em segundo plano. Coordenadas são guardadas com a precisão mínima necessária.
- **Fotos e EXIF**: remova metadados de localização das fotos antes de armazenar. Nunca exponha EXIF a outros membros.
- **Retenção**: defina prazo para endereços excluídos, convites usados ou expirados, logs de auditoria e dados de sessão. Auditoria é necessária para confiabilidade, mas também tem prazo.
- **Isolamento entre organizações** é uma obrigação de segurança. Deve ser coberto por testes automatizados.
- **Dados no dispositivo**: cache offline com dados pessoais deve ser criptografado quando sensível e apagado no logout ou quando o membro deixar a organização.
- **Direitos do titular** (acesso, correção, eliminação e portabilidade) devem ter fluxo claro no produto e canal de contato do encarregado.
- **Política de privacidade** disponível offline, em português e em espanhol.

## Princípios de produto

1. **Campo primeiro**: a experiência é projetada para celular, sob conexão lenta. Leveza, cache e offline são prioridades de produto.
2. **Distribuição clara do trabalho**: cards e atribuição definem quem visita o quê. A UI deve deixar o trabalho do membro óbvio.
3. **Dados confiáveis e auditáveis**: endereços, pins e eventos têm autor, data e fluxo de confirmação. A confiança no registro é o valor do produto.
4. **Colaboração por organização**: cada congregação tem contexto isolado. Ninguém fora da organização vê os dados.
5. **Privacidade por padrão**: coletar só o necessário, pedir permissões no momento do uso e apagar o que não tem mais finalidade.
6. **Segurança no servidor**: sessão e permissão são sempre revalidadas no servidor. O cliente nunca é fonte de verdade.
7. **Sensação de aplicativo nativo**: navegação inferior, transições suaves, feedback tátil e estados claros de carregamento, pendência e erro.

## Acessibilidade e inclusão

- Mobile-first: alvos de toque de pelo menos 44×44px, gestos simples e nenhuma função exclusiva de hover.
- Responsivo do celular (~420 dpi) até desktop full-HD (1920px ou mais).
- Conformidade com WCAG 2.2 nível AA: contraste mínimo, foco visível, labels em todos os campos e navegação por teclado no desktop.
- Textos escaláveis até 200% sem quebrar o layout.
- Respeito a `prefers-reduced-motion`, preferência de tema do sistema e safe-area insets.

## Compromissos de marca

- Nome **Direcciones_V3** e logo existente (`public/Logo.svg`).
- **Cor de destaque obrigatória `#ff6828`**. As demais cores devem combinar e contrastar com ela.
- **Texto sobre `#ff6828`** deve ser escuro (preto ou quase preto), pois texto branco nesse fundo fica abaixo de 3:1 e não atende ao WCAG.
- **Termos de domínio obrigatórios** que devem permanecer na UI: `levantamento`, `card`, `saída`, `tipo`, `território`, `condutor`.
- Interface em **português (Brasil) e espanhol**, com escolha do usuário.
- Conforto visual em modo claro e escuro, seguindo o sistema.

## Evidências disponíveis

- `README.md`: visão geral, stack, arquitetura, módulos, permissões e PWA.
- `prisma/schema.prisma`: modelo de dados real (user, organization, member, address, card, agenda, survey, invite_token).
- `app/` e `features/`: implementação existente das rotas e módulos.
- `AGENTS.md`: diretrizes de stack, arquitetura e segurança do repositório.
- Não há depoimentos, casos de clientes, menções na imprensa nem benchmarks reais. Não criar nenhum deles.

