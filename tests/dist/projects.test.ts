import { describe, it, expect } from 'vitest';
import type { HTMLElement, Node } from 'node-html-parser';
import { readHtml, readText, exists, listHtmlPages } from './helpers';

const CASES = ['osoul', 'saudi-stt', 'customer-voice', 'ai-stones', 'archio', 'finamaze-kyc'] as const;
const COMPANY_PROJECTS = [
  ['osoul', ['osoul-multi-tenancy', 'osoul-recommendations', 'osoul-server-side-tracking']],
  ['axelerated', ['saudi-stt', 'customer-voice', 'sowtek-omnichannel-chat', 'sowtek-voip', 'sowtek-flowbuilder']],
  ['finamaze', ['finamaze-kyc', 'finamaze-migration']],
  ['qalqul', ['qalqul-botpress', 'qalqul-nlu', 'qalqul-realtime']],
  ['p-10xjobs', ['10xjobs-ingestion', '10xjobs-search']],
] as const;
const H2 = ['Problem', 'Constraints', 'Architecture', 'Key decisions', 'Results', 'Stack and links'];

describe('chatbots case study', () => {
  const doc = readHtml('/projects/chatbots');
  const text = doc.querySelector('main')!.text;
  it('covers the three engines', () => {
    for (const engine of ['Botpress', 'Rasa', 'in-house engine']) expect(text).toContain(engine);
  });
  it('covers backend, UI and the security of a public bot', () => {
    expect(doc.querySelectorAll('main h2').map((h) => h.text.trim())).toEqual(H2);
    for (const s of ['widget', 'rate limit', 'prompt injection', 'PII']) expect(text.toLowerCase()).toContain(s.toLowerCase());
  });
  it('lists the Botpress integration as a deep dive and shows Rasa in the stack', () => {
    expect(doc.querySelector('main a[href="/projects/qalqul-botpress"]')).not.toBeNull();
    expect(doc.querySelector('ul[aria-label="Stack"] a[href="/about#skill-rasa"]')).not.toBeNull();
  });
});

describe('finamaze never names its identity stack', () => {
  const LEAK = /keycloak|oidc|openid|oauth/i;
  it('has no identity-provider case study', () => {
    expect(exists('projects/finamaze-keycloak.html')).toBe(false);
    expect(exists('projects/finamaze-keycloak.md')).toBe(false);
    expect(exists('og/projects/finamaze-keycloak.png')).toBe(false);
  });
  it('keeps the provider out of every Finamaze page and twin', () => {
    for (const p of ['projects/finamaze-migration', 'projects/finamaze-kyc', 'experience/finamaze']) {
      expect(readHtml(`/${p}`).querySelector('main')!.text, p).not.toMatch(LEAK);
      expect(readText(`${p}.md`), `${p}.md`).not.toMatch(LEAK);
    }
  });
  it('keeps the provider out of the machine outputs for Finamaze', () => {
    const projects = JSON.parse(readText('api/projects.json')) as Array<{ id: string }>;
    for (const p of projects.filter((x) => x.id.startsWith('finamaze'))) expect(JSON.stringify(p), p.id).not.toMatch(LEAK);
    const skills = JSON.parse(readText('api/skills.json')) as Array<{ id: string; evidence: string[] }>;
    for (const s of skills.filter((x) => LEAK.test(x.id))) expect(s.evidence.filter((e) => e.startsWith('finamaze')), s.id).toEqual([]);
    // Sentence level: the bio names Finamaze and, in a later AXS sentence, Keycloak.
    const sentences = readText('llms-full.txt').split(/(?<=[.!?])\s+|\n/);
    expect(sentences.filter((s) => /finamaze/i.test(s) && LEAK.test(s))).toEqual([]);
  });
});

describe('finamaze migration', () => {
  it('tells the B2C to multi-tenant B2B story', () => {
    const t = readHtml('/projects/finamaze-migration').querySelector('main')!.text;
    expect(t).toContain('B2C');
    expect(t).toContain('multi-tenant B2B');
    expect(t).toMatch(/infrastructure/i);
  });
});

/** Top-level case studies in grid order (featured first, then `order`), with their focus areas, main one first. */
const TOP = [
  ['osoul', ['backend']],
  ['saudi-stt', ['ml']],
  ['customer-voice', ['agentic', 'etl']],
  ['archio', ['backend']],
  ['osoul-ai-assistant', ['agentic']],
  ['osoul-recommendations', ['recsys']],
  ['ai-stones', ['agentic']],
  ['osoul-server-side-tracking', ['etl', 'backend']],
  ['translator', ['nlp']],
  ['sowtek-omnichannel-chat', ['backend']],
  ['finamaze-migration', ['backend']],
  ['chatbots', ['nlp']],
  ['qalqul-nlu', ['nlp']],
  ['10xjobs-ingestion', ['etl']],
] as const;
const AREA_ORDER = ['agentic', 'nlp', 'ml', 'recsys', 'etl', 'backend'] as const;
const CHILDREN: Record<string, string> = {
  'qalqul-botpress': 'chatbots', 'qalqul-realtime': 'qalqul-nlu', 'sowtek-voip': 'saudi-stt', '10xjobs-search': '10xjobs-ingestion',
  'osoul-multi-tenancy': 'osoul', 'osoul-table-sessions': 'osoul', 'sowtek-flowbuilder': 'sowtek-omnichannel-chat',
  'finamaze-kyc': 'finamaze-migration',
};

describe('projects index', () => {
  const doc = readHtml('/projects');
  it('has an All chip, then one filter chip per focus area in order, each with its count', () => {
    const chips = doc.querySelectorAll('nav[aria-label="Filter by area"] .area-filter');
    expect(chips.map((c) => c.getAttribute('data-filter'))).toEqual(['all', ...AREA_ORDER]);
    expect(chips[0].getAttribute('aria-current')).toBe('page');
    const count = (c: HTMLElement) => Number(c.querySelector('.tag-chip__count')!.text);
    expect(count(chips[0])).toBe(TOP.length);
    for (const c of chips.slice(1)) {
      const area = c.getAttribute('data-filter')!;
      expect(count(c), area).toBe(TOP.filter(([, f]) => (f as readonly string[]).includes(area)).length);
      expect(c.getAttribute('href'), area).toBe(`/projects?area=${area}`);
    }
  });
  it('shows the 13 top-level case studies as cards, featured first, tagged with their areas, Osoul marked flagship', () => {
    const items = doc.querySelectorAll('main li[data-focus]');
    const href = (li: HTMLElement) => { const c = li.querySelector('.project-card')!; return (c.tagName === 'A' ? c : c.querySelector('a'))!.getAttribute('href'); };
    expect(items.map(href)).toEqual(TOP.map(([s]) => `/projects/${s}`));
    expect(items.map((li) => li.getAttribute('data-focus'))).toEqual(TOP.map(([, f]) => f.join(' ')));
    expect(doc.querySelectorAll('main .project-card')).toHaveLength(TOP.length);
    expect(doc.querySelector('main a[href="/projects/osoul"]')!.text).toContain('Flagship');
  });
  it('lists every deep dive under its parent card', () => {
    for (const [child, parent] of Object.entries(CHILDREN)) {
      expect(doc.querySelector(`[data-parent="${parent}"] a[href="/projects/${child}"]`), `${parent} > ${child}`).not.toBeNull();
    }
  });
  it('gives every project card its own cover with alt text', () => {
    const imgs = doc.querySelectorAll('main .project-card img');
    expect(imgs.length).toBe(TOP.length);
    const names = imgs.map((i) => i.getAttribute('src')!.split('/').pop()!.split('.')[0]);
    expect(new Set(names).size, names.join(', ')).toBe(imgs.length);
    for (const img of imgs) expect(img.getAttribute('alt')?.trim()).toBeTruthy();
  });
  it('keeps every deep-dive URL alive, linking back to its parent (Review Focus 1)', () => {
    for (const [child, parent] of Object.entries(CHILDREN)) {
      expect(readHtml(`/projects/${child}`).querySelector(`main a[href="/projects/${parent}"]`), child).not.toBeNull();
    }
    expect(readHtml('/projects/archio').querySelector('h1')).not.toBeNull();
  });
  it('home features the three case studies with no more than two links to /projects', () => {
    const home = readHtml('/');
    expect(home.querySelectorAll('.featured-project')).toHaveLength(3);
    expect(home.querySelectorAll('main a[href="/projects"]').length).toBeLessThanOrEqual(2);
    expect(home.querySelectorAll('main a[href^="/projects#"]')).toHaveLength(0);
  });
});

describe.each(CASES)('/projects/%s', (slug) => {
  const doc = readHtml(`/projects/${slug}`);
  it('follows the case-study template', () => {
    expect(doc.querySelectorAll('main h2').map((h) => h.text.trim())).toEqual(H2);
  });
  it('shows each stack chip with an icon, linking to its skill', () => {
    const chips = doc.querySelectorAll('ul[aria-label="Stack"] a.chip');
    expect(chips.length).toBeGreaterThan(0);
    for (const a of chips) {
      expect(a.getAttribute('href')).toMatch(/^\/about#skill-[a-z0-9-]+$/);
      expect(a.querySelector('svg[aria-hidden="true"]'), a.text).not.toBeNull();
    }
  });
  it('has an accessible diagram with its Mermaid source', () => {
    expect(doc.querySelector('svg[role="img"] title')?.text.trim()).toBeTruthy();
    const source = doc.querySelectorAll('main details').find((d) => d.text.includes('Diagram source'));
    expect(source?.text).toMatch(/flowchart|graph/);
  });
  it('diagram colours come from the theme (Review Focus 2)', () => {
    for (const el of doc.querySelectorAll('svg[role="img"] *')) {
      for (const attr of ['fill', 'stroke', 'style']) {
        expect(el.getAttribute(attr) ?? '', `${slug} <${el.tagName}> ${attr}`).not.toMatch(/#[0-9a-f]{3,6}\b/i);
      }
    }
  });
  it('shows every metric as confirmed, with no sample badge', () => {
    for (const m of doc.querySelectorAll('.metric')) expect(m.querySelector('.badge'), m.text).toBeNull();
  });
  it('gives every image alt text and never uses excluded media', () => {
    for (const img of doc.querySelectorAll('main img')) {
      expect(img.getAttribute('alt')?.trim()).toBeTruthy();
      expect(img.getAttribute('src')).not.toMatch(/voice_customer|personal_picture/);
    }
  });
});

describe.each(COMPANY_PROJECTS.flatMap(([, s]) => s).filter((s) => s.includes('-') && !['saudi-stt', 'customer-voice', 'finamaze-kyc', 'osoul-recommendations', '10xjobs-search'].includes(s)))('/projects/%s', (slug) => {
  const doc = readHtml(`/projects/${slug}`);
  it('follows the case-study template with an accessible diagram', () => {
    expect(doc.querySelectorAll('main h2').map((h) => h.text.trim())).toEqual(H2);
    expect(doc.querySelector('svg[role="img"] title')?.text.trim()).toBeTruthy();
    for (const img of doc.querySelectorAll('main img')) expect(img.getAttribute('alt')?.trim()).toBeTruthy();
  });
});

it('10xjobs search explains segmentation through the hashing analogy', () => {
  const doc = readHtml('/projects/10xjobs-search');
  expect(doc.querySelectorAll('main h2').map((h) => h.text.trim())).toEqual(['Problem', 'Constraints', 'The hashing analogy', 'Architecture', 'Key decisions', 'Results', 'Stack and links']);
  expect(doc.querySelector('svg[role="img"] title')?.text.trim()).toBeTruthy();
});

it('10xjobs ingestion covers every pipeline stage', () => {
  const svg = readHtml('/projects/10xjobs-ingestion').querySelector('svg[role="img"]')!.text;
  for (const stage of ['Collection', 'Preprocessing', 'Processing', 'Matching']) expect(svg).toContain(stage);
});

it('image counts match the media plan (projects without screenshots show their cover)', () => {
  const count = (slug: string) => readHtml(`/projects/${slug}`).querySelectorAll('main picture').length;
  expect(count('osoul')).toBe(4);
  expect(count('saudi-stt')).toBe(1);
  expect(count('customer-voice')).toBe(1);
  expect(count('ai-stones')).toBe(1);
  expect(count('archio')).toBe(1);
  expect(count('translator')).toBe(1);
  expect(count('finamaze-kyc')).toBe(2);
});

it('open-source case studies link their repositories and the open-source page links back', () => {
  expect(readHtml('/projects/ai-stones').querySelector('a[href="https://github.com/alouani-youssef/stones"]')).not.toBeNull();
  expect(readHtml('/projects/archio').querySelector('a[href="https://github.com/alouani-youssef/archio"]')).not.toBeNull();
  expect(readHtml('/projects/translator').querySelector('a[href="https://github.com/alouani-youssef/translator"]')).not.toBeNull();
  const oss = readHtml('/open-source');
  expect(oss.querySelector('#ai-stones a[href="/projects/ai-stones"]')).not.toBeNull();
  expect(oss.querySelector('#archio a[href="/projects/archio"]')).not.toBeNull();
  expect(oss.querySelector('#translator a[href="/projects/translator"]')).not.toBeNull();
});

it('archio presents what the repository ships, with multi-node HA as the next milestone', () => {
  const doc = readHtml('/projects/archio');
  const text = doc.querySelector('main')!.text;
  for (const phase of ['Deduplication', 'Conversion', 'Quality', 'Embedding', 'Indexing']) expect(text).toContain(phase);
  expect(text).toMatch(/single node today/);
  expect(text).toMatch(/multi-node cluster .* next milestone/);
  const svg = doc.querySelector('svg[role="img"]')!.text;
  expect(svg).toMatch(/Docling/);
  expect(svg).not.toMatch(/Node 2|replica/i);
});

it('translator documents its cache tiers, routing and known limits', () => {
  const text = readHtml('/projects/translator').querySelector('main')!.text;
  for (const s of ['Exact', 'Normalized', 'Semantic', 'NLLB-200', 'multilingual-e5', 'Known limits']) expect(text).toContain(s);
});

it('marks Arabic text with lang="ar" and dir="rtl" (Review Focus 3)', () => {
  const ARABIC = /[؀-ۿ]/;
  const check = (node: Node, route: string) => {
    if (node.nodeType === 3 && ARABIC.test(node.rawText)) {
      let el = node.parentNode as HTMLElement | null;
      while (el && el.getAttribute?.('lang') !== 'ar') el = el.parentNode as HTMLElement | null;
      expect(el, `${route}: "${node.rawText.trim().slice(0, 40)}"`).not.toBeNull();
      expect(el!.getAttribute('dir')).toBe('rtl');
    }
    node.childNodes.forEach((c) => check(c, route));
  };
  for (const route of listHtmlPages()) check(readHtml(route).querySelector('body')!, route);
});
