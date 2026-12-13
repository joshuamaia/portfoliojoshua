# Joshua Maia Rodrigues · Currículo e portfólio

Currículo profissional e portfólio de **Joshua Maia Rodrigues** — Tech Lead, Arquiteto de Software e Desenvolvedor Full Stack Sênior com 16 anos de experiência em Java, Spring Boot, Angular, microsserviços e arquitetura orientada a eventos.

**Site:** [joshuamr.com.br](https://joshuamr.com.br) · versão em inglês: [joshuamr.com.br/?lang=en](https://joshuamr.com.br/?lang=en)

---

## Sumário

1. [Visão geral](#visão-geral)
2. [Dev Playground](#dev-playground)
3. [Arquitetura](#arquitetura)
4. [Tecnologias](#tecnologias)
5. [Estrutura de diretórios](#estrutura-de-diretórios)
6. [Instalação e execução](#instalação-e-execução)
7. [Como atualizar o currículo](#como-atualizar-o-currículo)
8. [Geração do PDF](#geração-do-pdf)
9. [Acessibilidade](#acessibilidade)
10. [Temas](#temas)
11. [Internacionalização](#internacionalização)
12. [SEO e dados estruturados](#seo-e-dados-estruturados)
13. [Segurança e privacidade](#segurança-e-privacidade)
14. [Testes](#testes)
15. [Resultados obtidos](#resultados-obtidos)
16. [Limitações conhecidas](#limitações-conhecidas)
17. [Informações a confirmar](#informações-a-confirmar)
18. [Publicação](#publicação)

---

## Visão geral

| Área | Conteúdo |
|---|---|
| **Início** (`/`) | Apresentação, disponibilidade remota, sobre mim, competências técnicas (com a origem de cada uma), projetos em destaque, idiomas e contato |
| **Experiência** (`/trabalhos`) | Linha do tempo com empresas, cargos, clientes, períodos, atividades e tecnologias |
| **Projetos** (`/projetos`) | Projetos autorais e provas de conceito com problema abordado, características técnicas, tecnologias e repositório; filtro por tecnologia |
| **Formação** (`/escolaridades`) | Formações em andamento e concluídas, com destaque por área (arquitetura, liderança, engenharia, full stack, IA) |
| **Cursos** (`/escolaridades/extra`) | Cursos complementares e certificados digitalizados |
| **Certificações** (`/certificados`) | Certificações profissionais e cursos certificados, com espaço para links de validação |
| **Explorar** (`/explore`) | Architecture Explorer, Engineering Challenges, mapa de competências, linha do tempo interativa e currículo direcionado |
| **Dev Playground** (`/playground`) | Oito jogos que rodam no navegador para demonstrar algoritmos, estruturas de dados e tecnologias web ([detalhes](#dev-playground)) |
| **Acessibilidade** (`/acessibilidade`) | Declaração de acessibilidade |
| **Currículo em PDF** | Versão visual e versão ATS, em português e inglês, geradas a partir dos mesmos dados do site |

---

## Dev Playground

*Explorando algoritmos, estruturas de dados e tecnologias web por meio de experiências interativas.*

Seção em `/playground` com oito jogos completos, executados só no navegador: sem backend, sem APIs externas e sem coleta de dados. Cada jogo tem instruções, controles por teclado, mouse e toque, textos em português e inglês, temas claro, escuro e de alto contraste, recordes locais e a seção **"Por trás do código"**, que explica objetivo, algoritmos, estruturas de dados, desafios, arquitetura e complexidade, com trechos reais do código-fonte e destaque de sintaxe.

![Página do Dev Playground com os oito jogos](readme/playground/home.png)

| Jogo | Destaques técnicos |
|---|---|
| **Jogo da Velha** | Dois jogadores ou contra o computador em três níveis; no difícil, Minimax com poda alfa-beta (nunca perde) |
| **Jogo da Memória** | Embaralhamento Fisher-Yates, três tamanhos de tabuleiro e pontuação por tempo e tentativas |
| **Snake** | Game loop com passo fixo (`requestAnimationFrame`), fila de direções e Canvas |
| **Fusão de Números** | Mecânica do 2048 com animação de deslizamento, desfazer e detecção de fim de jogo |
| **Queda de Blocos** | Mecânica do Tetris com rotação SRS (wall kicks), sorteio 7-bag, peça fantasma, reserva e níveis |
| **Campo Minado** | Primeiro clique sempre seguro, abertura em BFS iterativa, *chord* e modo bandeira para celular |
| **Sudoku** | Geração com solução única por backtracking (MRV) em Web Worker, dificuldade definida pelas técnicas lógicas exigidas, anotações, dicas e verificação de erros |
| **Cubo Mágico 3D** | Three.js/WebGL sobre um modelo matemático real (matrizes de rotação inteiras), notação U D L R F B e camadas do meio M E S, desfazer/refazer, cronômetro, invariantes de solvabilidade e demonstração da sequência inversa |

| | |
|---|---|
| ![Jogo da Velha](readme/playground/tic-tac-toe.png) | ![Jogo da Memória](readme/playground/memory.png) |
| ![Snake](readme/playground/snake.png) | ![Fusão de Números](readme/playground/number-merge.png) |
| ![Queda de Blocos](readme/playground/block-drop.png) | ![Campo Minado](readme/playground/minesweeper.png) |
| ![Sudoku](readme/playground/sudoku.png) | ![Cubo Mágico 3D](readme/playground/cube.png) |

**Arquitetura** (`src/app/playground/`)

- `games/<jogo>/`: `*.logic.ts` com as regras em funções puras e imutáveis, testáveis sem Angular; `*.component.*` com a apresentação (standalone, Signals, `OnPush`); `*.content.ts` com textos pt/en e a explicação técnica.
- `core/`: aleatoriedade com semente (testes determinísticos), game loop, cronômetro, persistência e destaque de sintaxe.
- `shared/`: página do jogo, instruções, "Por trás do código", placar, diálogo de resultado, direcional e gestos de toque.
- Cada jogo é uma rota com *lazy loading*. O Three.js (cerca de 140 KB com gzip) é baixado só ao abrir o cubo, e apenas se o navegador tiver WebGL; sem WebGL, aparece um aviso e o cubo continua utilizável pelos botões e pela planificação 2D.
- Os trechos de "Por trás do código" são extraídos do fonte real (marcadores `// #region snippet:<id>`) por `scripts/generate-snippets.mjs`, que roda no build e nos testes. Os exemplos nunca divergem da implementação.
- Recordes e preferências ficam só no `localStorage`, com chaves versionadas (`devPlayground:v1:<jogo>:<nome>`) e validação dos dados lidos. Se o armazenamento estiver indisponível, os jogos continuam funcionando e um aviso é exibido.
- Recursos liberados ao sair de cada jogo: timers, `requestAnimationFrame`, Web Worker, geometrias, materiais e contexto WebGL.

"Queda de Blocos" e "Fusão de Números" são implementações próprias das mecânicas de Tetris e 2048, sem nomes, logotipos ou visual oficiais. Os ícones dos cards são SVGs próprios.

---

## Arquitetura

```
 src/app/data/*.ts  ──►  Fonte única de dados (TypeScript tipado, textos pt/en)
        │
        ├──►  Site Angular (componentes leem os dados + I18nService)
        ├──►  scripts/generate-static.mjs ──► PDFs (visual/ATS × pt/en), sitemap.xml,
        │                                     robots.txt, llms.txt, structured-data.json
        └──►  Currículo direcionado (PDF gerado no navegador, sob demanda)

 npm run build
   1. prebuild   → generate-static.mjs   (PDFs e arquivos de SEO)
   2. ng build   → docs/                 (Angular, lazy loading por página)
   3. postbuild  → prerender.mjs         (HTML pré-renderizado por rota, JSON-LD, CSP, 404.html)
```

- **Fonte única de dados:** perfil, competências, experiências, projetos, formação, cursos, certificações e idiomas ficam em `src/app/data`. O site, os PDFs, o JSON-LD, o sitemap e o `llms.txt` consomem esses mesmos arquivos.
- **Origem das competências calculada, não declarada:** cada competência é marcada como *experiência profissional*, *projetos autorais*, *certificação* ou *conhecimento complementar*, conforme apareça nas experiências, nos projetos ou nas certificações (`src/app/data/skills.ts`).
- **Angular 22:** NgModules nas páginas originais; componentes standalone, Signals, `@if/@for/@defer` e `OnPush` nos recursos novos. Cada página é carregada sob demanda.
- **Pré-renderização:** após o build, o Chrome headless abre cada rota e grava `docs/<rota>/index.html`. O conteúdo profissional fica no HTML entregue, sem depender de JavaScript, e qualquer URL funciona por acesso direto no GitHub Pages.

---

## Tecnologias

| Área | Tecnologias |
|---|---|
| Framework | Angular 22, TypeScript 6, Signals, componentes standalone |
| Interface | CSS próprio com tokens de tema, subconjunto do Bootstrap 5 (reboot e modal), ng-bootstrap (modais), Font Awesome 7 |
| Fontes | Inter, JetBrains Mono e Atkinson Hyperlegible, hospedadas no próprio site |
| PDF | jsPDF (geração), ng2-pdf-viewer/pdf.js (visualização, carregado sob demanda) |
| Dev Playground | Canvas 2D, Web Worker, Three.js (WebGL, carregado só na rota do cubo) |
| Testes | Jasmine + Karma (unitários), Playwright + axe-core (e2e e acessibilidade), Lighthouse |
| Build e publicação | @angular/build (esbuild), scripts Node (geração estática e pré-renderização), GitHub Pages |

Dependências adicionadas: `@playwright/test` e `@axe-core/playwright` (somente desenvolvimento, para os testes de acessibilidade). Para o Dev Playground: `three` (produção, carregada só na rota do cubo) e `@types/three` (desenvolvimento).

---

## Estrutura de diretórios

```
src/
├── app/
│   ├── data/                 # Fonte única: profile, skills, experience, projects, education,
│   │                         # certificates, resume-profiles, architectures, challenges, skills-map
│   ├── i18n/                 # Tipos de idioma, I18nService e textos da interface (ui-strings.ts)
│   ├── a11y/                 # Painel e preferências de acessibilidade, guia de leitura, VLibras
│   ├── seo/                  # SeoService (title, description, canonical, OG, Twitter, hreflang)
│   ├── resume/               # Documento de currículo e geradores de PDF (visual e ATS)
│   ├── projetos/             # Página e card de projetos autorais
│   ├── acessibilidade/       # Declaração de acessibilidade
│   ├── explore/              # Architecture Explorer, Challenges, mapa, timeline, currículo direcionado
│   ├── playground/           # Dev Playground: core/, shared/, home/ e games/<jogo>/
│   ├── home/ trabalho/ escolaridades/ certificados/   # Páginas do currículo
│   ├── menu/ topo/ rodape/ shared/                     # Navegação, cabeçalho, rodapé, componentes comuns
│   └── testing/              # Utilitários dos testes unitários
├── assets/
│   ├── cv/                   # PDFs gerados (não editar à mão)
│   ├── fonts/                # Fontes woff2 hospedadas localmente
│   └── og-image.png          # Imagem de compartilhamento (1200×630)
├── bootstrap-subset.scss     # Partes do Bootstrap usadas pelo site
├── styles.css                # Tokens de tema, alto contraste, preferências de acessibilidade
├── index.html                # Metadados e script inicial (tema, idioma, acessibilidade)
└── sitemap.xml, robots.txt, llms.txt, structured-data.json   # Gerados
scripts/                      # generate-static, generate-snippets, prerender, generate-og-image, lighthouse, serve-docs
readme/                       # Imagens usadas neste README
e2e/                          # Testes Playwright + axe-core
docs/                         # Build publicado no GitHub Pages
```

---

## Instalação e execução

Requisitos: Node.js `^22.22.3`, `^24.15.0` ou `>=26` e npm. Para a pré-renderização, os testes e2e e o Lighthouse: Google Chrome instalado (ou `CHROME_PATH` apontando para o executável).

```bash
npm install
npm start                 # http://localhost:4200
```

| Script | O que faz |
|---|---|
| `npm start` | Servidor de desenvolvimento |
| `npm run static` | Gera os trechos do Dev Playground, PDFs, sitemap, robots, llms.txt e JSON-LD a partir dos dados |
| `npm run snippets` | Só regera os trechos de "Por trás do código" do Dev Playground |
| `npm run build` | `static` + build de produção em `docs/` + pré-renderização |
| `npm run test:ci` | Testes unitários (Karma, ChromeHeadless) |
| `npm run e2e` | Testes e2e e de acessibilidade sobre `docs/` (rode o build antes) |
| `npm run lighthouse` | Lighthouse mobile e desktop sobre `docs/` |
| `npm run og-image` | Regera a imagem de compartilhamento |

---

## Como atualizar o currículo

1. Edite o arquivo correspondente em `src/app/data/`:

   | Para alterar… | Arquivo |
   |---|---|
   | Título, subtítulo, resumo, links, idiomas, disponibilidade | `profile.ts` |
   | Competências técnicas | `skills.ts` |
   | Experiências (cargos, clientes, atividades, tecnologias, destaques) | `experience.ts` |
   | Projetos autorais | `projects.ts` |
   | Formação e cursos | `education.ts` |
   | Certificações (e links de validação em `credentialUrl`) | `certificates.ts` |
   | Textos da interface | `src/app/i18n/ui-strings.ts` |

2. Todo texto visível tem as versões `pt` e `en`.
3. Rode `npm run build`: os PDFs, o sitemap, o JSON-LD e as páginas pré-renderizadas são atualizados juntos.
4. Rode `npm run test:ci`. Os testes acusam inconsistências, como uma competência sem comprovação, um texto sem tradução ou uma alteração de empresa ou período.

---

## Geração do PDF

São gerados quatro arquivos em `src/assets/cv/`, com o mesmo conteúdo factual:

| Arquivo | Versão |
|---|---|
| `Joshua_Maia_Rodrigues_CV_PT-BR.pdf` / `_EN.pdf` | **Visual**: faixa de cabeçalho e duas colunas |
| `Joshua_Maia_Rodrigues_CV_ATS_PT-BR.pdf` / `_ATS_EN.pdf` | **ATS**: uma coluna, títulos de seção explícitos, sem elementos decorativos |

- Formato A4, duas páginas, texto selecionável, links clicáveis (LinkedIn, GitHub, portfólio e repositórios).
- Página 1: nome, contatos, título, resumo, competências e experiências recentes. Página 2: demais experiências, projetos autorais selecionados, certificações, formação e idiomas.
- Metadados de título, autor, assunto, palavras-chave e idioma do documento.
- Experiências não são divididas entre páginas quando cabem inteiras em uma.
- O **currículo direcionado** (`/explore/resume`) gera no navegador uma versão ATS com foco em *Backend Java*, *Frontend Angular* ou *Tech Lead / Full Stack Engineering*, reordenando e destacando dados sem alterá-los.

O código de geração (`src/app/resume/`) não depende do Angular e é o mesmo no build e no navegador. A compatibilidade com sistemas ATS é razoável, mas não há garantia de leitura idêntica por todos os sistemas.

---

## Acessibilidade

Meta de referência: **WCAG 2.2 nível AA**, WAI-ARIA, eMAG e Lei Brasileira de Inclusão (Lei nº 13.146/2015).

**Implementado de forma nativa**
- HTML semântico: `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, listas reais e hierarquia de títulos H1–H3.
- `lang` do documento conforme o idioma (`pt-BR`/`en`). Conteúdos só em inglês são marcados com `lang="en"`.
- Atalho "Pular para o conteúdo principal", foco sempre visível e nenhum `tabindex` positivo.
- Navegação completa por teclado, com setas em abas e grupos de opções, Escape em diálogos e no menu móvel.
- Nomes acessíveis em botões com ícone, ícones decorativos ocultos e anúncios com `aria-live`.
- Contraste verificado nos temas claro, escuro e de alto contraste.
- Áreas de toque de 44 px, reflow em 320 px e texto em 200% sem perda de conteúdo.
- Respeito a `prefers-color-scheme`, `prefers-reduced-motion`, `prefers-contrast` e `forced-colors`.

**Painel de acessibilidade** (botão no canto inferior esquerdo de todas as páginas, `<dialog>` modal nativo)
- Tamanho do texto (90% a 200%) e espaçamento entre linhas, letras e palavras (valores da WCAG 1.4.12).
- Alto contraste, tema claro/escuro, fonte de fácil leitura (Atkinson Hyperlegible), destaque de links e de títulos.
- Desativação de animações, guia de leitura e restauração dos padrões.
- Preferências salvas apenas no `localStorage` (nunca enviadas a serviços) e aplicadas antes da renderização, por um script inicial, para evitar mudanças de layout.
- O foco fica preso no diálogo, Escape fecha o painel e o foco volta ao botão que o abriu.

**VLibras:** integração com a distribuição oficial, carregada **somente** quando o visitante a ativa no painel. Ela não afeta o carregamento inicial e tem caráter complementar. A declaração de acessibilidade explica os aspectos de privacidade.

---

## Temas

Os temas são definidos por tokens CSS em `src/styles.css` e controlados por atributos no `<html>`:

| Atributo | Valores | Origem |
|---|---|---|
| `data-bs-theme` | `light` / `dark` | Preferência salva ou `prefers-color-scheme` |
| `data-contrast` | `high` | Painel ou `prefers-contrast: more` |
| Classes `a11y-*` | Espaçamentos, fonte, destaques, movimento, texto ampliado | Painel de acessibilidade |

Para criar um novo token, defina-o em `:root` e nos blocos de tema e de alto contraste.

---

## Internacionalização

- Português (padrão) e inglês, com o seletor **EN/PT** no cabeçalho. A escolha fica salva, e `?lang=en` abre qualquer página em inglês.
- Textos de dados usam o tipo `L` (`{ pt, en }`); textos da interface ficam em `src/app/i18n/ui-strings.ts`. O tipo do inglês é derivado do português, então o compilador acusa traduções faltando.
- Datas e durações são formatadas por idioma, e PDFs são gerados nos dois idiomas.
- O nível de inglês informado no currículo não foi alterado.
- **Exceção:** os conteúdos técnicos *Architecture Explorer* e *Engineering Challenges* estão apenas em inglês, marcados com `lang="en"` e com aviso em português.

---

## SEO e dados estruturados

- Título e description por página e idioma, canonical, Open Graph, Twitter Cards e `hreflang` (`pt-BR`, `en`, `x-default`).
- **HTML pré-renderizado** para todas as rotas: o conteúdo está no HTML entregue.
- `sitemap.xml` com alternâncias de idioma, `robots.txt`, favicon e imagem de compartilhamento.
- **JSON-LD (Schema.org)** em todas as páginas: `WebSite`, `ProfilePage`, `Person` (`jobTitle`, `sameAs`, `knowsAbout`, `alumniOf`, `hasCredential`, `knowsLanguage`) e `SoftwareSourceCode` para cada projeto, tudo gerado a partir dos mesmos dados exibidos.
- **`llms.txt`**: resumo profissional público seguindo a convenção experimental llms.txt. Não há garantia de indexação por ferramentas de IA.

---

## Segurança e privacidade

- **Content Security Policy** (meta) em todas as páginas, com hash dos scripts inline, `object-src 'none'` e `base-uri 'self'`. Só são liberados os domínios do VLibras.
- Fontes e worker do pdf.js servidos pelo próprio site (sem Google Fonts e sem jsDelivr), sem analytics nem rastreamento.
- Links externos com `rel="noopener noreferrer"`.
- Nenhum dado pessoal sensível (CPF, RG, endereço, telefone ou e-mail) é publicado. O contato é feito pelo LinkedIn.
- HTTPS pelo GitHub Pages com `upgrade-insecure-requests`. Cabeçalhos HTTP (HSTS, `frame-ancestors`) não podem ser configurados no GitHub Pages.

---

## Testes

```bash
npm run test:ci      # unitários
npm run build
npm run e2e          # e2e + acessibilidade (axe-core) sobre docs/
npm run lighthouse   # Lighthouse mobile e desktop
```

- **Unitários (Karma/Jasmine)**: dados (consistência, traduções, origem das competências, projetos e certificações), idioma, SEO, preferências e painel de acessibilidade, currículo e PDF, além dos recursos interativos.
- **Dev Playground (unitários, aleatoriedade com semente)**: regras de cada jogo (vitória, empate, Minimax que nunca perde, Fisher-Yates, colisões, fusões, rotação SRS e 7-bag, primeiro clique seguro e abertura em BFS, solução única e classificação do Sudoku), persistência versionada e, no cubo, 4 giros de 90° restauram, movimento + inverso restauram, embaralhamentos são solucionáveis e estados impossíveis são detectados.
- **E2E (Playwright + axe-core)** sobre o build servido como no GitHub Pages:
  - **Varredura axe** (WCAG 2.0/2.1/2.2 A e AA) em 22 páginas (incluindo o Dev Playground e os 8 jogos) × 4 combinações (pt-BR claro, en escuro, alto contraste claro e escuro) × desktop e celular.
  - **Teclado**: atalho para o conteúdo, foco visível, diálogo modal com Escape e retorno do foco, abas com setas e menu móvel.
  - **Funcionais**: navegação, idioma e tema persistentes, preferências restauradas, PDFs, visualizador carregado sob demanda, links externos, páginas sem JavaScript, sitemap, robots e llms.txt.
  - **Responsividade**: 320 px em todas as páginas, texto em 200%, espaçamentos da WCAG 1.4.12, orientação horizontal e áreas de toque.
  - **Dev Playground**: cards e rotas diretas dos 8 jogos, "Por trás do código", jogada e reinício, troca de idioma e de tema sem reiniciar a partida, preferência salva, Sudoku pelo teclado e cubo (movimento + inverso, solução após embaralhar e recorde exibido no card).

---

## Resultados obtidos

Testes de 13/12/2026, após o Dev Playground. Lighthouse e Core Web Vitals medidos em 07/12/2026, antes do Dev Playground, sobre o build de produção servido localmente com gzip (não foram medidos de novo).

| Verificação | Resultado |
|---|---|
| Testes unitários | **257 aprovados** (104 do Dev Playground) |
| Testes e2e e de acessibilidade | **280 aprovados** |
| axe-core | **0 violações** (de qualquer nível) em 176 varreduras |
| Lighthouse desktop | Desempenho **99–100**, Acessibilidade **100**, Boas práticas **100**, SEO **100** |
| Lighthouse mobile (simulação de 4G lento) | Desempenho **89–91**, Acessibilidade **100**, Boas práticas **100**, SEO **100** |
| Core Web Vitals (laboratório) | Desktop: LCP 0,7–0,8 s, CLS 0, TBT 0 ms. Mobile: LCP 3,0–3,3 s, CLS ≤ 0,01, TBT 60–150 ms |

**Antes × depois (Lighthouse mobile, página inicial):** CSS inicial de 253 KB para 54 KB, JavaScript inicial de 705 KB para 328 KB e CLS de 0,29 para 0. Também saíram as requisições ao Google Fonts e ao jsDelivr.

**Impacto do Dev Playground no carregamento inicial:** +4 KB de JavaScript com gzip (item de menu, rota e textos); os jogos ficam em chunks próprios (11–12 KB com gzip cada, no máximo) e o Three.js só é baixado na rota do cubo.

Pontuações automáticas **não comprovam** conformidade com a WCAG: ver limitações e avaliação manual.

---

## Limitações conhecidas

- **Conformidade:** a meta é WCAG 2.2 AA, sem declaração de conformidade integral. Não houve auditoria especializada nem sessões de teste com NVDA, JAWS, VoiceOver ou TalkBack; o código segue as práticas esperadas por esses leitores.
- **LCP no celular:** 3,0–3,3 s em simulação de rede lenta. Sem *hydration*, o Angular recria a página pré-renderizada ao iniciar. A melhoria futura é migrar para SSG com `@angular/ssr` e hydration.
- **PDF:** o jsPDF não gera estrutura de tags (PDF/UA) nem incorpora as fontes padrão. Há metadados, idioma, texto selecionável e links. Na versão visual, a ordem de leitura começa pela coluna lateral; para leitura automatizada, use a versão ATS.
- **Idiomas:** Architecture Explorer e Engineering Challenges estão apenas em inglês. A versão em inglês usa `?lang=en`, sem páginas pré-renderizadas próprias.
- **VLibras:** é um serviço externo; disponibilidade, acessibilidade e privacidade dependem dele. A CSP libera `vlibras.gov.br` e o caminho `cdn.jsdelivr.net/gh/spbgovbr-vlibras/`, para onde o serviço redireciona.
- **Segurança:** a CSP via `<meta>` exige `style-src 'unsafe-inline'` (estilos de componentes do Angular). `frame-ancestors` e HSTS dependem de cabeçalhos HTTP, indisponíveis no GitHub Pages.
- **Dev Playground:** o cubo precisa de WebGL para a visão 3D (sem ele, há aviso, botões e planificação 2D). A demonstração do cubo apenas reproduz o inverso dos movimentos feitos; não há resolvedor para posições arbitrárias. No Sudoku, o nível difícil exige pares ocultos, X-Wing ou técnicas além delas, conforme informado na tela. Recordes ficam só no navegador do visitante.
- **Antes da inicialização:** o HTML pré-renderizado é exibido antes do JavaScript, mas os botões só respondem depois que o Angular inicia (poucas centenas de milissegundos em conexões comuns).

---

## Informações a confirmar

- **16 anos de experiência:** as experiências listadas começam em 09/2014 (cerca de 12 anos). Os anos anteriores (por exemplo, desde o Tecnólogo de 2007) poderiam ser detalhados em `experience.ts`.
- **Competências sem comprovação nos dados**, por isso fora do currículo: Microfrontends, API Gateway, Caffeine, Google Cloud (Pub/Sub, Storage, GCP) e Code Review. Se forem usadas profissionalmente, inclua-as em `skills.ts` e na experiência correspondente.
- **LogLens:** não foi encontrado repositório com esse nome. O **TraceFlow** (análise de logs) foi incluído no lugar.
- **Flowable:** aparece apenas como tecnologia de projetos autorais (FlowableLab e ProposalFlow), já que foi retirado das experiências profissionais.
- **Formação:** a instituição do Tecnólogo segue o PDF (FATEC-PB, 2007); o site anterior indicava "Uniespe". A Licenciatura em Matemática (UFCG) não tem ano informado.
- **Credenciais digitais:** os links de validação (Credly, Oracle CertView, Microsoft Learn) podem ser adicionados em `credentialUrl`.
- **Versões de Java e Angular nos empregos:** os dados indicam as versões usadas nos projetos autorais (Java 21/25, Spring Boot 3.5/4, Angular 20–22), mas não as usadas em cada empresa.

---

## Publicação

O build de produção é gerado em `docs/` e publicado pelo GitHub Pages a partir do branch `master`. O arquivo `src/CNAME` é copiado para o build, mantendo o domínio próprio.

```bash
npm run build
git add -A && git commit -m "Atualiza currículo" && git push
```

---

**Joshua Maia Rodrigues** · Brasília – DF, Brasil · [LinkedIn](https://www.linkedin.com/in/joshuamaia/) · [GitHub](https://github.com/joshuamaia) · [joshuamr.com.br](https://joshuamr.com.br)
