import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { profile } from '../data/profile';
import { L } from '../i18n/i18n';
import { I18nService } from '../i18n/i18n.service';
import { SharedModule } from '../shared/shared.module';

/** Data da última avaliação de acessibilidade (atualizar a cada nova avaliação) */
export const LAST_REVIEW = '2026-12-07';

interface StatementSection {
  id: string;
  title: L;
  paragraphs?: L[];
  items?: L[];
}

const sections: StatementSection[] = [
  {
    id: 'compromisso',
    title: { pt: 'Compromisso', en: 'Commitment' },
    paragraphs: [
      {
        pt: 'Este site foi desenvolvido para que qualquer pessoa, incluindo pessoas com deficiência, consiga ler e navegar pelo meu currículo. A acessibilidade é tratada como requisito do projeto, da estrutura HTML aos componentes interativos.',
        en: 'This site was built so that anyone, including people with disabilities, can read and navigate my resume. Accessibility is treated as a project requirement, from the HTML structure to the interactive components.',
      },
    ],
  },
  {
    id: 'diretrizes',
    title: { pt: 'Diretrizes adotadas', en: 'Guidelines' },
    items: [
      { pt: 'WCAG 2.2, nível AA, como meta de referência.', en: 'WCAG 2.2, level AA, as the reference target.' },
      { pt: 'WAI-ARIA, usado apenas quando a semântica nativa do HTML não é suficiente.', en: 'WAI-ARIA, used only when native HTML semantics are not enough.' },
      { pt: 'eMAG — Modelo de Acessibilidade em Governo Eletrônico.', en: 'eMAG — Brazilian Government Accessibility Model.' },
      { pt: 'Lei Brasileira de Inclusão (Lei nº 13.146/2015).', en: 'Brazilian Inclusion Law (Law No. 13,146/2015).' },
    ],
  },
  {
    id: 'recursos',
    title: { pt: 'Recursos disponíveis', en: 'Available features' },
    items: [
      {
        pt: 'Painel de acessibilidade (botão no canto inferior esquerdo de todas as páginas): tamanho do texto, espaçamento entre linhas, letras e palavras, alto contraste, tema claro ou escuro, fonte de fácil leitura, destaque de links e títulos, desativação de animações e guia de leitura.',
        en: 'Accessibility panel (button at the bottom-left corner of every page): text size, line, letter and word spacing, high contrast, light or dark theme, easy-to-read font, link and heading highlighting, animation toggle and reading guide.',
      },
      {
        pt: 'As preferências ficam salvas apenas neste navegador e não são enviadas a nenhum serviço.',
        en: 'Preferences are saved only in this browser and are never sent to any service.',
      },
      {
        pt: 'Respeito às preferências do sistema: tema (prefers-color-scheme), movimento reduzido (prefers-reduced-motion), contraste (prefers-contrast) e cores forçadas (forced-colors). Todas podem ser sobrescritas no painel.',
        en: 'System preferences are respected: theme (prefers-color-scheme), reduced motion (prefers-reduced-motion), contrast (prefers-contrast) and forced colors (forced-colors). All can be overridden in the panel.',
      },
      {
        pt: 'Conteúdo em português e inglês, com o idioma da página informado aos leitores de tela.',
        en: 'Content in Portuguese and English, with the page language exposed to screen readers.',
      },
      {
        pt: 'Integração opcional com o VLibras (tradução para Libras), carregada somente quando ativada no painel.',
        en: 'Optional VLibras integration (Brazilian Sign Language), loaded only when turned on in the panel.',
      },
      {
        pt: 'Currículo em PDF em duas versões: visual e ATS (uma coluna, texto selecionável).',
        en: 'Resume PDF in two versions: visual and ATS (single column, selectable text).',
      },
    ],
  },
  {
    id: 'teclado',
    title: { pt: 'Navegação por teclado', en: 'Keyboard navigation' },
    items: [
      { pt: 'Tab e Shift + Tab percorrem links e controles em ordem lógica, com foco sempre visível.', en: 'Tab and Shift + Tab move through links and controls in a logical order, with a visible focus indicator.' },
      { pt: 'O primeiro Tab exibe o atalho "Pular para o conteúdo principal".', en: 'The first Tab shows the "Skip to main content" shortcut.' },
      { pt: 'Enter e Espaço acionam botões; Escape fecha o painel de acessibilidade, janelas e o menu móvel.', en: 'Enter and Space activate buttons; Escape closes the accessibility panel, dialogs and the mobile menu.' },
      { pt: 'As setas do teclado alternam abas e opções nas ferramentas da seção Explorar.', en: 'Arrow keys switch tabs and options in the Explore tools.' },
    ],
  },
  {
    id: 'tecnologias',
    title: { pt: 'Avaliação e tecnologias assistivas', en: 'Evaluation and assistive technologies' },
    paragraphs: [
      {
        pt: 'Avaliação automatizada com axe-core (testes Playwright em todas as páginas, nos dois idiomas) e Lighthouse, além de verificação manual de navegação por teclado, ampliação de texto até 200%, reflow em 320 px de largura, alto contraste e redução de movimento.',
        en: 'Automated evaluation with axe-core (Playwright tests on every page, in both languages) and Lighthouse, plus manual checks of keyboard navigation, text zoom up to 200%, reflow at 320 px width, high contrast and reduced motion.',
      },
      {
        pt: 'O código segue as práticas esperadas por NVDA, JAWS, VoiceOver e TalkBack (nomes acessíveis, landmarks, títulos hierárquicos e anúncios com aria-live), mas ainda não houve uma sessão de teste com cada um desses leitores de tela.',
        en: 'The code follows the practices expected by NVDA, JAWS, VoiceOver and TalkBack (accessible names, landmarks, heading hierarchy and aria-live announcements), but no test session has yet been run with each of these screen readers.',
      },
    ],
  },
  {
    id: 'limitacoes',
    title: { pt: 'Limitações conhecidas', en: 'Known limitations' },
    items: [
      {
        pt: 'Este site busca conformidade com a WCAG 2.2 AA, mas não declara conformidade integral: não houve auditoria especializada nem testes com usuários de tecnologias assistivas.',
        en: 'This site aims for WCAG 2.2 AA conformance but does not claim full conformance: there has been no expert audit or testing with assistive technology users.',
      },
      {
        pt: 'Os conteúdos técnicos "Architecture Explorer" e "Engineering Challenges" estão disponíveis apenas em inglês e marcados como tal para leitores de tela.',
        en: 'The "Architecture Explorer" and "Engineering Challenges" technical content is available in English only.',
      },
      {
        pt: 'Os diagramas interativos em SVG têm uma descrição textual equivalente, mas são mais fáceis de explorar com mouse ou toque.',
        en: 'Interactive SVG diagrams have an equivalent text description, but are easier to explore with a mouse or touch.',
      },
      {
        pt: 'Os PDFs têm texto selecionável, links e metadados de título, autoria e idioma, mas não possuem estrutura de tags (PDF/UA), que a biblioteca de geração utilizada não suporta.',
        en: 'The PDFs have selectable text, links and title, author and language metadata, but no tag structure (PDF/UA), which the generation library does not support.',
      },
      {
        pt: 'As imagens dos certificados não reproduzem todo o texto do documento; o nome e a data de cada certificado estão disponíveis em texto na página.',
        en: 'Certificate images do not reproduce all the document text; the name and date of each certificate are available as text on the page.',
      },
      {
        pt: 'O VLibras é um serviço externo do Governo Federal: sua acessibilidade e privacidade dependem desse serviço, e ele não substitui a tradução por intérpretes de Libras.',
        en: 'VLibras is an external Brazilian Government service: its accessibility and privacy depend on that service, and it does not replace human Libras interpreters.',
      },
    ],
  },
];

@Component({
  selector: 'app-accessibility-statement',
  imports: [FontAwesomeModule, SharedModule],
  templateUrl: './accessibility-statement.component.html',
  styleUrl: './accessibility-statement.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccessibilityStatementComponent {
  readonly i18n = inject(I18nService);
  readonly sections = sections;
  readonly profile = profile;
  readonly lastReview = LAST_REVIEW;

  readonly reviewDate = computed(() =>
    new Intl.DateTimeFormat(this.i18n.lang(), { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${LAST_REVIEW}T00:00:00Z`)),
  );

  readonly contact = computed<L>(() => ({
    pt: 'Encontrou alguma barreira de acessibilidade? Envie uma mensagem pelo LinkedIn ou abra uma issue no repositório do site no GitHub, informando a página, o problema e, se possível, o navegador e a tecnologia assistiva utilizados.',
    en: 'Found an accessibility barrier? Send a message on LinkedIn or open an issue in the site repository on GitHub, describing the page, the problem and, if possible, the browser and assistive technology you used.',
  }));
}
