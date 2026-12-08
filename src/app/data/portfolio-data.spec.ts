import { certificateGroups, coreCertificates } from './certificates';
import { courses, degrees } from './education';
import { experiences, listedExperienceYears } from './experience';
import { profile } from './profile';
import { projects } from './projects';
import { evidenceFor, skillGroups } from './skills';

/** Itens que não têm evidência nos dados e por isso foram deixados fora de propósito */
const EXCLUDED_WITHOUT_EVIDENCE = ['Microfrontends', 'API Gateway', 'Caffeine', 'Google Cloud Pub/Sub', 'Google Cloud Platform (GCP)'];

describe('portfolio data (single source of truth)', () => {
  it('keeps the professional identification required by the brief', () => {
    expect(profile.title.pt).toBe('Tech Lead | Arquiteto de Software | Desenvolvedor Full Stack Sênior');
    expect(profile.subtitle.pt).toContain('Event-Driven Architecture');
    expect(profile.yearsOfExperience).toBe(16);
    expect(profile.availability.pt).toContain('100% remotas');
    expect(profile.links.github).toBe('https://github.com/joshuamaia');
    expect(profile.links.linkedin).toBe('https://www.linkedin.com/in/joshuamaia/');
    expect(profile.links.website).toBe('https://joshuamr.com.br');
  });

  it('preserves companies, periods and the reported English level', () => {
    expect(experiences.map((e) => [e.company, e.start, e.end])).toEqual([
      ['Freelancer', '2026-04', undefined],
      ['Spassu', '2024-04', '2026-03'],
      ['Capgemini', '2023-08', '2024-01'],
      ['CODATA', '2014-09', '2023-09'],
    ]);
    expect(profile.languages[1].level.pt).toContain('Básico/intermediário');
  });

  it('has every visible text in both languages', () => {
    const both = (l: { pt: string; en: string }) => !!l.pt.trim() && !!l.en.trim();
    experiences.forEach((e) => {
      expect(both(e.role!)).withContext(e.company).toBeTrue();
      e.activities.forEach((a) => expect(both(a)).withContext(e.company).toBeTrue());
    });
    projects.forEach((p) => [p.description, p.problem, ...p.highlights].forEach((l) => expect(both(l)).withContext(p.id).toBeTrue()));
    degrees.forEach((d) => expect(both(d.title)).toBeTrue());
    courses.forEach((c) => expect(both(c.description)).withContext(c.title).toBeTrue());
    skillGroups.forEach((g) => expect(both(g.title)).withContext(g.id).toBeTrue());
  });

  it('computes an evidence source for every skill and keeps unproven ones out', () => {
    const names = skillGroups.flatMap((g) => g.items.map((i) => (typeof i.name === 'string' ? i.name : i.name.en)));
    EXCLUDED_WITHOUT_EVIDENCE.forEach((name) => expect(names).not.toContain(name));
    const professional = skillGroups.flatMap((g) => g.items).filter((i) => evidenceFor(i).includes('professional'));
    expect(professional.length).toBeGreaterThan(20);
    const byName = (n: string) => skillGroups.flatMap((g) => g.items).find((i) => i.name === n)!;
    expect(evidenceFor(byName('Java'))).toContain('professional');
    expect(evidenceFor(byName('Keycloak'))).toEqual(['projects']);
    expect(evidenceFor(byName('Amazon Web Services (AWS)'))).toEqual(['certification']);
    expect(evidenceFor(byName('DB2'))).toEqual(['complementary']);
  });

  it('only links personal projects to public GitHub repositories, without invented demos', () => {
    expect(new Set(projects.map((p) => p.id)).size).toBe(projects.length);
    projects.forEach((p) => {
      expect(p.repository).toMatch(/^https:\/\/github\.com\/joshuamaia\/[a-z]+$/);
      expect(p.demo).toBeUndefined();
      expect(p.technologies.length).toBeGreaterThan(3);
    });
    expect(projects.filter((p) => p.featured).length).toBeGreaterThanOrEqual(3);
  });

  it('separates completed and in-progress education and keeps institutions', () => {
    expect(degrees.filter((d) => d.inProgress).length).toBe(3);
    expect(degrees.every((d) => d.inProgress || d.year !== undefined || d.institution === 'UFCG')).toBeTrue();
  });

  it('keeps the required professional certifications without invented credential links', () => {
    const core = coreCertificates().map((c) => c.title);
    expect(core).toEqual([
      'Oracle Certified Professional, Java EE 7 Application Developer',
      'Sun Certified Java Programmer 1.5',
      'AWS Certified Cloud Practitioner (CLF-C02)',
      'Microsoft Certified: Azure Fundamentals (AZ-900)',
      'Scrum Foundation Professional Certificate',
      'Scrum Fundamentals Certified',
    ]);
    certificateGroups.flatMap((g) => g.items).forEach((c) => expect(c.credentialUrl).toBeUndefined());
  });

  it('documents the gap between listed periods and the stated years of experience', () => {
    // Os períodos listados começam em 2014; os 16 anos informados incluem experiência anterior
    // não detalhada no currículo (ver README, "Informações a confirmar").
    expect(listedExperienceYears(new Date(2026, 11, 7))).toBe(12);
  });
});
