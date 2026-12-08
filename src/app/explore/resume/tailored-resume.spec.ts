import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { experiences, formatPeriod } from '../../data/experience';
import { profile } from '../../data/profile';
import { findResumeProfile, resumeProfiles } from '../../data/resume-profiles';
import { buildResume, experienceRelevance, missingFocus } from '../../resume/resume-document';
import { resumeFile } from '../../resume/resume-files';
import { clearStoredPreferences, registerIcons, useLang } from '../../testing/test-icons';
import { ResumePdfService, pdfSafe } from './resume-pdf.service';
import { TailoredResumeComponent } from './tailored-resume.component';

const backend = findResumeProfile('backend')!;
const frontend = findResumeProfile('frontend')!;

describe('tailored resume builder', () => {
  it('offers the three requested profiles', () => {
    expect(resumeProfiles.map((p) => p.name.en)).toEqual(['Backend Java', 'Frontend Angular', 'Tech Lead / Full Stack Engineering']);
  });

  for (const resumeProfile of [undefined, ...resumeProfiles]) {
    for (const lang of ['pt-BR', 'en'] as const) {
      it(`preserves companies, roles, periods and activities (${resumeProfile?.id ?? 'standard'}, ${lang})`, () => {
        const resume = buildResume(lang, resumeProfile);
        const t = (v?: { pt: string; en: string }) => (v ? (lang === 'en' ? v.en : v.pt) : undefined);
        expect(resume.experience.map((e) => [e.company, e.role, e.client, e.period])).toEqual(
          experiences.map((job) => [job.company, t(job.role), t(job.client), formatPeriod(job, lang)]),
        );
        resume.experience.forEach((entry, i) => {
          expect(entry.activities).toEqual(experiences[i].activities.map((a) => t(a)!));
          expect([...entry.technologies].sort()).toEqual([...experiences[i].technologies].sort());
        });
        expect(resume.title).toBe(t(profile.title)!);
        expect(resume.summary).toEqual(profile.summary.map((s) => t(s)!));
      });
    }
  }

  it('orders skill groups and puts the prioritized skills first', () => {
    const resume = buildResume('en', backend);
    expect(resume.skills[0].title).toBe('Back End');
    expect(resume.skills.at(-1)?.title).toBe('Front End');
    const backEnd = resume.skills[0];
    expect(backEnd.items.slice(0, backEnd.highlighted.length).every((item) => backEnd.highlighted.includes(item))).toBeTrue();
    expect(buildResume('en', frontend).skills[0].title).toBe('Front End');
  });

  it('classifies relevance from matching technologies', () => {
    const job = { company: 'X', start: '2020-01', activities: [], technologies: ['Angular', 'Git'] };
    expect(experienceRelevance(job, frontend)).toEqual({ relevance: 'medium', matched: ['Angular'] });
    expect(experienceRelevance({ ...job, technologies: ['Git'] }, frontend).relevance).toBe('low');
  });

  it('never claims focus areas that are missing from the portfolio data', () => {
    expect(missingFocus(frontend, 'en')).toEqual(['Component architecture']);
    expect(buildResume('en', frontend).focus?.areas).not.toContain('Component architecture');
    expect(buildResume('en', frontend).focus?.areas).toContain('RxJS');
    expect(missingFocus(backend)).toEqual([]);
  });

  it('uses a separate file name per profile and language', () => {
    const names = resumeProfiles.flatMap((p) => [buildResume('en', p).fileName, buildResume('pt-BR', p).fileName]);
    expect(new Set(names).size).toBe(6);
    expect(names).not.toContain(resumeFile('visual', 'en').split('/').pop()!);
  });
});

describe('ResumePdfService', () => {
  it('replaces characters outside the PDF standard fonts', () => {
    expect(pdfSafe('Apr 2026 — Present · Brasília – DF “x” → y…')).toBe('Apr 2026 - Present · Brasília - DF "x" -> y...');
  });

  it('generates a text-based PDF with metadata, language and links', async () => {
    const service = TestBed.inject(ResumePdfService);
    const blob = await service.generate(buildResume('pt-BR', backend));
    expect(blob.type).toBe('application/pdf');
    const content = await blob.text();
    expect(content.startsWith('%PDF')).toBeTrue();
    expect(content).toContain('/Lang (pt-BR)');
    expect(content).toContain('/Author (Joshua Maia Rodrigues)');
    expect(content).toContain('/URI (https://github.com/joshuamaia)');
  });
});

describe('TailoredResumeComponent', () => {
  let harness: RouterTestingHarness;
  let pdf: jasmine.SpyObj<ResumePdfService>;

  beforeEach(async () => {
    clearStoredPreferences();
    pdf = jasmine.createSpyObj<ResumePdfService>('ResumePdfService', ['generate', 'download']);
    pdf.generate.and.resolveTo(new Blob(['%PDF'], { type: 'application/pdf' }));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'resume', component: TailoredResumeComponent }]),
        { provide: ResumePdfService, useValue: pdf },
      ],
    });
    registerIcons();
    useLang('en');
    harness = await RouterTestingHarness.create();
  });

  async function open(url = '/resume'): Promise<HTMLElement> {
    await harness.navigateByUrl(url);
    harness.detectChanges();
    return harness.routeNativeElement!;
  }

  async function settle(): Promise<void> {
    await harness.fixture.whenStable();
    harness.detectChanges();
  }

  it('starts with Tech Lead / Full Stack Engineering and links the full resume', async () => {
    const el = await open();
    expect(el.querySelector('[role="radio"][aria-checked="true"]')?.textContent).toContain('Tech Lead / Full Stack Engineering');
    expect(el.querySelector('.tr-actions a')?.getAttribute('href')).toBe(resumeFile('visual', 'en'));
  });

  it('updates the preview when another profile is selected', async () => {
    const el = await open();
    el.querySelectorAll<HTMLButtonElement>('[role="radio"]')[1].click();
    await settle();
    expect(TestBed.inject(Router).url).toContain('profile=frontend');
    expect(el.querySelector('.tr-title')?.textContent).toContain('Focus: Frontend Angular');
    expect(el.querySelector('.tr-skill strong')?.textContent).toContain('Front End');
    expect(el.querySelectorAll('.tr-job').length).toBe(experiences.length);
  });

  it('follows the interface language', async () => {
    const el = await open('/resume?profile=backend');
    useLang('pt-BR');
    harness.detectChanges();
    expect(el.querySelector('.tr-section')?.textContent).toContain('Resumo profissional');
  });

  it('generates and downloads the tailored PDF', async () => {
    const el = await open('/resume?profile=backend');
    el.querySelector<HTMLButtonElement>('.tr-actions .btn-primary-x')!.click();
    await settle();
    expect(pdf.generate).toHaveBeenCalledWith(jasmine.objectContaining({ profileId: 'backend', lang: 'en' }));
    expect(pdf.download).toHaveBeenCalledWith(jasmine.any(Blob), 'Joshua_Maia_Rodrigues_CV_Backend_Java_EN.pdf');
    expect(el.querySelector('.tr-status')?.textContent).toContain('Generated');
  });

  it('reports a generation error', async () => {
    pdf.generate.and.rejectWith(new Error('boom'));
    const el = await open();
    el.querySelector<HTMLButtonElement>('.tr-actions .btn-primary-x')!.click();
    await settle();
    expect(pdf.download).not.toHaveBeenCalled();
    expect(el.querySelector('.tr-status')?.textContent).toContain('could not be generated');
  });
});
