import { DEFAULT_STAMPS, MetadataOptions, PageRef, buildPdf, chunkPages, encodable, extractText, imagesToPdf, layoutImage, loadPdfLib, openPdf, openPdfJs, parseRanges, sniffImage, visualToUser } from './pdf';

const META: MetadataOptions = { values: { title: '', author: '', subject: '', keywords: '', creator: '', producer: '' }, remove: {}, removeXmp: false };

/** PDF de teste com N páginas; cada página traz o texto "Doc X pág. i" */
async function makePdf(label: string, pages: number, opts: { rotate?: number; author?: string } = {}): Promise<Uint8Array> {
  const lib = await loadPdfLib();
  const doc = await lib.PDFDocument.create();
  const font = await doc.embedFont(lib.StandardFonts.Helvetica);
  for (let i = 1; i <= pages; i++) {
    const p = doc.addPage([300 + i, 400]);
    p.drawText(`${label} pag ${i}`, { x: 20, y: 200, size: 14, font });
    if (opts.rotate) p.setRotation(lib.degrees(opts.rotate));
  }
  doc.setTitle(`${label} título`);
  if (opts.author) doc.setAuthor(opts.author);
  return doc.save({ useObjectStreams: false });
}

describe('Document Studio — intervalos e layout', () => {
  it('interpreta intervalos, grupos, abertos e inválidos', () => {
    expect(parseRanges('1-3, 5, 8-', 10)).toEqual({ ok: true, groups: [[1, 2, 3, 5, 8, 9, 10]] });
    expect(parseRanges('-2; 4-3; último', 6)).toEqual({ ok: true, groups: [[1, 2], [4, 3], [6]] });
    expect(parseRanges('', 3)).toEqual({ ok: true, groups: [] });
    expect(parseRanges('1, 11', 10)).toEqual({ ok: false, token: '11' });
    expect(parseRanges('a-b', 10)).toEqual({ ok: false, token: 'a-b' });
    expect(parseRanges('0', 10).ok).toBeFalse();
    expect(chunkPages(7, 3)).toEqual([[1, 2, 3], [4, 5, 6], [7]]);
    expect(chunkPages(2, 0)).toEqual([[1], [2]]);
  });

  it('posiciona imagens proporcionalmente, em paisagem automática e com margens', () => {
    const a4 = layoutImage(2000, 1000, { size: 'A4', orientation: 'auto', marginMm: 10, fit: 'contain' });
    expect([Math.round(a4.pageW), Math.round(a4.pageH)]).toEqual([842, 595]);
    expect(a4.w / a4.h).toBeCloseTo(2, 5);
    expect(a4.w).toBeCloseTo(841.89 - 2 * 10 * (72 / 25.4), 3);
    expect(a4.x).toBeCloseTo((a4.pageW - a4.w) / 2, 5);
    const portrait = layoutImage(2000, 1000, { size: 'A4', orientation: 'portrait', marginMm: 0, fit: 'contain' });
    expect(portrait.pageW).toBeLessThan(portrait.pageH);
    const small = layoutImage(100, 50, { size: 'A4', orientation: 'portrait', marginMm: 10, fit: 'original' });
    expect([small.w, small.h]).toEqual([75, 37.5]);
    const img = layoutImage(400, 300, { size: 'image', orientation: 'auto', marginMm: 0, fit: 'contain' });
    expect([img.pageW, img.pageH, img.x, img.y]).toEqual([300, 225, 0, 0]);
  });

  it('converte posição visual para o espaço da página em cada rotação', () => {
    const box = { x: 0, y: 0, width: 200, height: 100 };
    expect(visualToUser(0, box, 10, 20)).toEqual({ x: 10, y: 20, angle: 0 });
    // girada 90° (horário): a página visível tem 100 × 200; o canto inferior esquerdo visível é (200, 0) no espaço do usuário
    expect(visualToUser(90, box, 0, 0)).toEqual({ x: 200, y: 0, angle: 90 });
    expect(visualToUser(180, box, 0, 0)).toEqual({ x: 200, y: 100, angle: 180 });
    expect(visualToUser(270, box, 0, 0)).toEqual({ x: 0, y: 100, angle: 270 });
    expect(visualToUser(-90, box, 0, 0).angle).toBe(270);
  });

  it('identifica imagens pela assinatura e troca caracteres que a fonte padrão não codifica', () => {
    expect(sniffImage(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('jpg');
    expect(sniffImage(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]))).toBe('png');
    expect(sniffImage(new TextEncoder().encode('GIF89a......'))).toBe('other');
    expect(sniffImage(new TextEncoder().encode('%PDF-1.7'))).toBeNull();
    const font = { encodeText: (t: string) => (/[^\u0000-\u00ff]/.test(t) ? (() => { throw new Error('x'); })() : null) };
    expect(encodable(font as never, 'Ação ✓ 日本')).toBe('Ação ? ??');
  });
});

describe('Document Studio — pdf-lib e PDF.js reais', () => {
  it('une, reordena, duplica, gira, remove e preserva o conteúdo das páginas', async () => {
    const a = await makePdf('A', 3);
    const b = await makePdf('B', 2, { rotate: 90 });
    const pages: PageRef[] = [
      { source: 1, index: 1, rotation: 0 },
      { source: 0, index: 0, rotation: 90 },
      { source: 0, index: 0, rotation: 0 },
      { source: 0, index: 2, rotation: -90 },
    ];
    const out = await buildPdf([a, b], pages, { stamps: DEFAULT_STAMPS, metadata: META });
    const lib = await loadPdfLib();
    const doc = await lib.PDFDocument.load(out);
    expect(doc.getPageCount()).toBe(4);
    expect(doc.getPages().map((p) => p.getRotation().angle)).toEqual([90, 90, 0, 270]);
    expect(doc.getPages().map((p) => Math.round(p.getWidth()))).toEqual([302, 301, 301, 303]);
    const js = await openPdfJs(out);
    if (js === 'encrypted') throw new Error('unexpected');
    const text = await extractText(js.doc);
    await js.destroy();
    expect(text).toEqual(['B pag 2', 'A pag 1', 'A pag 1', 'A pag 3']);
  }, 30000);

  it('aplica numeração, cabeçalho, rodapé, marca d’água e metadados (incluindo remoção)', async () => {
    const src = await makePdf('C', 2, { author: 'Pessoa Ficticia' });
    const out = await buildPdf([src], [{ source: 0, index: 0, rotation: 0 }, { source: 0, index: 1, rotation: 90 }], {
      stamps: {
        ...DEFAULT_STAMPS,
        pageNumbers: { enabled: true, template: 'Página {n} de {total}', position: 'right', startAt: 1 },
        header: { enabled: true, text: 'Relatório ✓', position: 'center' },
        footer: { enabled: true, text: 'Uso interno', position: 'left' },
        watermark: { enabled: true, text: 'RASCUNHO', opacity: 0.2, size: 40 },
      },
      metadata: { values: { title: 'Novo título', author: '', subject: 'Assunto', keywords: 'a, b', creator: '', producer: '' }, remove: { author: true }, removeXmp: true },
    });
    const lib = await loadPdfLib();
    const doc = await lib.PDFDocument.load(out, { updateMetadata: false });
    expect(doc.getTitle()).toBe('Novo título');
    expect(doc.getAuthor()).toBeUndefined();
    expect(doc.getSubject()).toBe('Assunto');
    expect(doc.getKeywords()).toBe('a b');
    expect(doc.getCreator()).toBe('Document Studio');
    const js = await openPdfJs(out);
    if (js === 'encrypted') throw new Error('unexpected');
    const text = await extractText(js.doc);
    await js.destroy();
    expect(text[0]).toContain('Página 1 de 2');
    expect(text[1]).toContain('Página 2 de 2');
    expect(text[0]).toContain('Relatório ?');
    expect(text[0]).toContain('Uso interno');
    expect(text[0]).toContain('RASCUNHO');
    expect(text[0]).toContain('C pag 1');
  }, 30000);

  it('em página girada, cabeçalho, número e marca d’água ficam na posição visual correta', async () => {
    const src = await makePdf('E', 1);
    for (const rotation of [90, 180, 270]) {
      const out = await buildPdf([src], [{ source: 0, index: 0, rotation }], {
        stamps: {
          ...DEFAULT_STAMPS,
          pageNumbers: { enabled: true, template: 'NUM', position: 'center', startAt: 1 },
          header: { enabled: true, text: 'TOPO', position: 'center' },
          watermark: { enabled: true, text: 'MARCA', opacity: 0.2, size: 30 },
        },
        metadata: META,
      });
      const js = await openPdfJs(out);
      if (js === 'encrypted') throw new Error('unexpected');
      const page = await js.doc.getPage(1);
      const vp = page.getViewport({ scale: 1 });
      const items = (await page.getTextContent()).items.filter((i): i is typeof i & { str: string; transform: number[]; width: number } => 'str' in i);
      // ponto inicial de cada texto e direção da linha de base, em coordenadas visuais (y cresce para baixo)
      const at = (str: string) => {
        const it = items.find((i) => i.str === str)!;
        const [x, y] = vp.convertToViewportPoint(it.transform[4], it.transform[5]);
        const [x2, y2] = vp.convertToViewportPoint(it.transform[4] + it.transform[0], it.transform[5] + it.transform[1]);
        return { x, y, angle: Math.round((Math.atan2(-(y2 - y), x2 - x) * 180) / Math.PI) };
      };
      const top = at('TOPO');
      const num = at('NUM');
      const mark = at('MARCA');
      const ctx = `rotação ${rotation}`;
      expect(top.angle).withContext(ctx).toBe(0);
      expect(num.angle).withContext(ctx).toBe(0);
      expect(mark.angle).withContext(ctx).toBe(45);
      expect(top.y).withContext(ctx).toBeLessThan(vp.height * 0.15);
      expect(num.y).withContext(ctx).toBeGreaterThan(vp.height * 0.85);
      expect(Math.abs(top.x - vp.width / 2)).withContext(ctx).toBeLessThan(vp.width * 0.2);
      // a marca começa no quadrante inferior esquerdo e sobe na diagonal
      expect(mark.x).withContext(ctx).toBeLessThan(vp.width / 2);
      expect(mark.y).withContext(ctx).toBeGreaterThan(vp.height / 2);
      page.cleanup();
      await js.destroy();
    }
  }, 30000);

  it('recusa PDF protegido, arquivo que não é PDF e PDF corrompido', async () => {
    const plain = await makePdf('D', 1);
    const s = new TextDecoder('latin1').decode(plain);
    // acrescenta /Encrypt ao trailer: pdf-lib passa a considerar o arquivo protegido
    const enc = new Uint8Array([...s.replace('trailer\n<<', 'trailer\n<<\n/Encrypt 1 0 R')].map((c) => c.charCodeAt(0)));
    expect(await openPdf(enc)).toEqual({ ok: false, reason: 'encrypted' });
    expect(await openPdf(new TextEncoder().encode('não sou um PDF'))).toEqual({ ok: false, reason: 'not-pdf' });
    expect((await openPdf(new TextEncoder().encode('%PDF-1.7\n%%EOF'))).ok).toBeFalse();
    const ok = await openPdf(plain);
    expect(ok.ok && ok.pageCount).toBe(1);
    expect(ok.ok && ok.info.title).toBe('D título');
    expect(ok.ok && ok.signed).toBeFalse();
  });

  it('gera PDF a partir de imagens (PNG real) com uma página por imagem', async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 40;
    canvas.height = 20;
    canvas.getContext('2d')!.fillRect(0, 0, 40, 20);
    const png = new Uint8Array(await (await new Promise<Blob>((r) => canvas.toBlob((b) => r(b!), 'image/png'))).arrayBuffer());
    const jpg = new Uint8Array(await (await new Promise<Blob>((r) => canvas.toBlob((b) => r(b!), 'image/jpeg', 0.9))).arrayBuffer());
    const out = await imagesToPdf(
      [
        { bytes: png, kind: 'png', width: 40, height: 20 },
        { bytes: jpg, kind: 'jpg', width: 40, height: 20 },
      ],
      { size: 'A4', orientation: 'auto', marginMm: 10, fit: 'contain', title: 'Fotos' },
    );
    const lib = await loadPdfLib();
    const doc = await lib.PDFDocument.load(out);
    expect(doc.getPageCount()).toBe(2);
    expect(Math.round(doc.getPage(0).getWidth())).toBe(842);
    expect(doc.getTitle()).toBe('Fotos');
  });
});
