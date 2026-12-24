/*
 * Ponto de entrada usado no build (empacotado com esbuild por generate-static.mjs).
 * Reaproveita a fonte única de dados do site para gerar PDFs e arquivos de SEO.
 */
import { jsPDF } from 'jspdf';
import { coreCertificates } from '../src/app/data/certificates';
import { degrees } from '../src/app/data/education';
import { profile } from '../src/app/data/profile';
import { projects } from '../src/app/data/projects';
import { allSkillNames } from '../src/app/data/skills';
import { challenges } from '../src/app/data/challenges';
import { GAMES } from '../src/app/playground/games.catalog';
import { LABS } from '../src/app/engineering-playground/labs.catalog';
import { AI_LABS } from '../src/app/ai-playground/ai-labs.catalog';
import { TOOLS } from '../src/app/professional-tools/tools.catalog';
import { Lang } from '../src/app/i18n/i18n';
import { UI } from '../src/app/i18n/ui-strings';
import { buildResume } from '../src/app/resume/resume-document';
import { resumeFile } from '../src/app/resume/resume-files';
import { writeAtsResume, writeVisualResume } from '../src/app/resume/resume-pdf';
import { SHARE_IMAGE, SITE_URL, canonicalUrl } from '../src/app/seo/site';

export { resumeFile };

export function generatePdf(kind: 'visual' | 'ats', lang: Lang): { bytes: ArrayBuffer; pages: number } {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const resume = buildResume(lang);
  if (kind === 'ats') writeAtsResume(doc, resume);
  else writeVisualResume(doc, resume);
  return { bytes: doc.output('arraybuffer'), pages: doc.getNumberOfPages() };
}

/** Rotas pré-renderizadas e incluídas no sitemap */
export const ROUTES: { path: string; seo: keyof (typeof UI)['pt-BR']['meta'] }[] = [
  { path: '/', seo: 'home' },
  { path: '/trabalhos', seo: 'experience' },
  { path: '/projetos', seo: 'projects' },
  { path: '/escolaridades', seo: 'education' },
  { path: '/escolaridades/extra', seo: 'courses' },
  { path: '/certificados', seo: 'certificates' },
  { path: '/acessibilidade', seo: 'accessibility' },
  { path: '/explore/architecture', seo: 'explore' },
  { path: '/explore/challenges', seo: 'explore' },
  ...challenges.map((c) => ({ path: `/explore/challenges/${c.id}`, seo: 'explore' as const })),
  { path: '/explore/skills', seo: 'explore' },
  { path: '/explore/timeline', seo: 'explore' },
  { path: '/explore/resume', seo: 'explore' },
  { path: '/playground', seo: 'playground' },
  ...GAMES.map((g) => ({ path: `/playground/${g.id}`, seo: 'playground' as const })),
  { path: '/engineering-playground', seo: 'engineering' },
  ...LABS.map((l) => ({ path: `/engineering-playground/${l.id}`, seo: 'engineering' as const })),
  { path: '/ai-playground', seo: 'ai' },
  ...AI_LABS.map((l) => ({ path: `/ai-playground/${l.id}`, seo: 'ai' as const })),
  { path: '/professional-tools', seo: 'tools' },
  ...TOOLS.map((t) => ({ path: `/professional-tools/${t.id}`, seo: 'tools' as const })),
];

export function metaFor(seo: keyof (typeof UI)['pt-BR']['meta'], lang: Lang) {
  return UI[lang].meta[seo];
}

export { SITE_URL, SHARE_IMAGE, canonicalUrl };

/** JSON-LD (Schema.org): ProfilePage + Person + WebSite + projetos (SoftwareSourceCode) */
export function structuredData(): object {
  const personId = `${SITE_URL}/#person`;
  const institutions = [...new Set(degrees.map((d) => d.institution).filter((v): v is string => !!v))];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: profile.name,
        inLanguage: ['pt-BR', 'en'],
        publisher: { '@id': personId },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${SITE_URL}/#profile`,
        url: `${SITE_URL}/`,
        name: UI['pt-BR'].meta.home.title,
        description: UI['pt-BR'].meta.home.description,
        inLanguage: 'pt-BR',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        mainEntity: { '@id': personId },
      },
      {
        '@type': 'Person',
        '@id': personId,
        name: profile.name,
        jobTitle: profile.title.pt,
        description: profile.summary[0].pt,
        url: `${SITE_URL}/`,
        image: `${SITE_URL}/${profile.photo}`,
        sameAs: [profile.links.linkedin, profile.links.github],
        address: { '@type': 'PostalAddress', addressLocality: 'Brasília', addressRegion: 'DF', addressCountry: 'BR' },
        knowsLanguage: [
          { '@type': 'Language', name: 'Portuguese', alternateName: 'pt-BR' },
          { '@type': 'Language', name: 'English', alternateName: 'en' },
        ],
        knowsAbout: allSkillNames('en'),
        alumniOf: institutions.map((name) => ({ '@type': 'EducationalOrganization', name })),
        hasCredential: [
          ...coreCertificates().map((c) => ({
            '@type': 'EducationalOccupationalCredential',
            name: c.title,
            credentialCategory: 'certification',
          })),
          ...degrees
            .filter((d) => !d.inProgress)
            .map((d) => ({
              '@type': 'EducationalOccupationalCredential',
              name: d.title.pt,
              credentialCategory: 'degree',
              ...(d.institution ? { recognizedBy: { '@type': 'EducationalOrganization', name: d.institution } } : {}),
            })),
        ],
      },
      ...projects.map((p) => ({
        '@type': 'SoftwareSourceCode',
        '@id': `${SITE_URL}/projetos/#${p.id}`,
        name: p.name,
        description: p.description.pt,
        codeRepository: p.repository,
        keywords: p.technologies.join(', '),
        author: { '@id': personId },
      })),
    ],
  };
}

export function sitemap(today: string): string {
  const urls = ROUTES.map(
    (r) => `  <url>
    <loc>${canonicalUrl(r.path, 'pt-BR')}</loc>
    <lastmod>${today}</lastmod>
    <xhtml:link rel="alternate" hreflang="pt-BR" href="${canonicalUrl(r.path, 'pt-BR')}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${canonicalUrl(r.path, 'en')}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${canonicalUrl(r.path, 'pt-BR')}"/>
  </url>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
}

export function robots(): string {
  return `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
}

/** llms.txt — convenção experimental (https://llmstxt.org); não garante indexação por IA */
export function llmsTxt(): string {
  const pdf = (kind: 'visual' | 'ats', lang: Lang) => `${SITE_URL}/${resumeFile(kind, lang)}`;
  return `# ${profile.name}

> ${profile.summary[0].en}

${profile.title.en}. ${profile.subtitle.en}. ${profile.availability.en}. Based in ${profile.location.en}.

This file follows the experimental llms.txt convention. It summarizes public professional information that is also available on the site.

## Pages

- [Home](${SITE_URL}/): summary, technical skills, featured projects, languages and contact
- [Work experience](${SITE_URL}/trabalhos/): companies, roles, periods and responsibilities
- [Personal projects](${SITE_URL}/projetos/): public repositories and proofs of concept
- [Education](${SITE_URL}/escolaridades/) and [courses](${SITE_URL}/escolaridades/extra/)
- [Certifications](${SITE_URL}/certificados/)
- [Accessibility statement](${SITE_URL}/acessibilidade/)
- [Dev Playground](${SITE_URL}/playground/): browser games that demonstrate algorithms and data structures (${GAMES.map((g) => g.name.en).join(', ')})
- [Engineering Playground](${SITE_URL}/engineering-playground/): browser-only labs on algorithms, data structures, SQL (SQLite in WebAssembly), distributed architecture and concurrency simulation, design patterns, incident debugging, BPMN, security, performance, a résumé terminal and system design challenges (${LABS.map((l) => l.name.en).join(', ')})
- [AI Playground](${SITE_URL}/ai-playground/): AI concepts demonstrated locally in the browser, with no external AI APIs: real BPE tokenization (cl100k_base), TF-IDF vectors and cosine similarity, RAG with real retrieval, temperature/top-k/top-p sampling, a rule-based agent and context window strategies (${AI_LABS.map((l) => l.name.en).join(', ')})
- [Professional Tools](${SITE_URL}/professional-tools/): free professional tools that run entirely in the browser, with no sign-up, backend or external APIs (${TOOLS.map((t) => t.name.en).join(', ')})
- English version of any page: add \`?lang=en\` to the URL

## Resume (PDF)

- [Resume — English](${pdf('visual', 'en')}) · [ATS version](${pdf('ats', 'en')})
- [Currículo — Português](${pdf('visual', 'pt-BR')}) · [Versão ATS](${pdf('ats', 'pt-BR')})

## Personal projects

${projects.map((p) => `- [${p.name}](${p.repository}): ${p.description.en}`).join('\n')}

## Contact

- [LinkedIn](${profile.links.linkedin})
- [GitHub](${profile.links.github})
`;
}
