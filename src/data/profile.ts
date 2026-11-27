import { z } from 'astro/zod';
import { FOCUS_IDS, focusTitle } from '../lib/focus';

export const profileSchema = z.object({
  name: z.string(),
  jobTitle: z.string(),
  headline: z.string(),
  oneLiner: z.string().max(160),
  shortBio: z.string(),
  /** Paragraphs, or a lead sentence followed by a bullet list. */
  longBio: z.array(z.union([z.string(), z.object({ lead: z.string(), items: z.array(z.string()).min(1) })])).min(1),
  /** How I work, shown on the About page beside the stack. */
  principles: z.array(z.object({ icon: z.string(), title: z.string(), body: z.string() })).min(1),
  /** Data privacy and security on the About page: frameworks I build to, then practices. */
  security: z.object({
    intro: z.string(),
    frameworks: z.array(z.object({ icon: z.string(), name: z.string(), scope: z.string(), body: z.string() })).min(1),
    practices: z.array(z.object({ icon: z.string(), title: z.string(), body: z.string(), tags: z.array(z.string()).optional() })).min(1),
  }),
  /** The AI toolkit on the About page: a typical pipeline, then tools grouped by job. */
  aiToolkit: z.object({
    pipeline: z.array(z.string()).min(2),
    groups: z.array(z.object({ icon: z.string(), title: z.string(), body: z.string(), tools: z.array(z.string()).min(1) })).min(1),
  }),
  location: z.object({ city: z.string(), country: z.string(), timeZone: z.string() }),
  /** Shown on the home hero, About, contact, CV and footer. */
  availability: z.object({ roles: z.string(), relocation: z.string(), short: z.string() }),
  languages: z.array(z.object({ code: z.string(), name: z.string() })),
  email: z.email(),
  links: z.object({
    github: z.url(),
    linkedin: z.url(),
    /** Current Medium account; the older one (alouani-youssef.medium.com) was lost but stays in sameAs. */
    medium: z.url(),
    osoul: z.url(),
    /** Google Calendar appointment schedule; each booking gets a Google Meet link. */
    schedule: z.url(),
    chess: z.url(),
  }),
  /** The human side of the About page: family, views, hobbies. */
  personal: z.object({
    intro: z.string(),
    /** `icon` is a lucide:/si: id; `detail` is revealed on hover; `href` + `cta` make the card a link. */
    groups: z
      .array(z.object({
        icon: z.string(), title: z.string(), body: z.string(), detail: z.string().optional(),
        tags: z.array(z.string()).optional(), wide: z.boolean().optional(), highlight: z.boolean().optional(),
        href: z.url().optional(), cta: z.string().optional(),
      }))
      .min(1),
  }),
  sameAs: z.array(z.url()),
  /** `project` is the slug of the case study that best shows the area, featured on the home page. */
  expertise: z
    .array(z.object({ id: z.enum(FOCUS_IDS), title: z.string(), body: z.string(), skills: z.array(z.string()), project: z.string() }))
    .length(6)
    .refine((xs) => xs.every((x, i) => x.id === FOCUS_IDS[i] && x.title === focusTitle(x.id)), { message: 'expertise must follow FOCUS_AREAS order and titles' }),
  faq: z.array(z.object({ q: z.string(), a: z.string() })).min(6).max(8),
  now: z.object({ updated: z.string(), items: z.array(z.string()) }),
  knowsAbout: z.array(z.string()),
});

export type Profile = z.infer<typeof profileSchema>;

export const profile: Profile = {
  name: 'Youssef Alouani',
  jobTitle: 'AI Engineer',
  headline: 'I build AI that works on real data in production, and keeps that data safe. AI engineer with a backend foundation: RAG and MCP over private data, Saudi-dialect speech, recommendations and privacy-aware assistants, evaluated before they ship.',
  oneLiner: 'Casablanca-based AI engineer with a backend foundation: RAG, MCP, speech and privacy-aware assistants that work on real data in production.',
  shortBio:
    'Youssef Alouani is an AI engineer in Casablanca with a backend foundation, and the founder of Osoul, where he leads engineering, product and business, a Revenue-as-a-Service (RaaS) growth engine for fine-dining restaurants. He builds the systems that let models work on real data in production while keeping that data safe: conversational AI at Qalqul Engine, fintech AI at Finamaze, and Whisper fine-tuning, RAG and MCP servers at Axelerated Solutions.',
  longBio: [
    "I'm an AI engineer in Casablanca with a backend foundation in workflow engines and event-driven systems, and the founder of Osoul. I build the systems that let models work on real data in production, and keep that data safe.",
    'I came to AI through conversation. At Qalqul Engine I worked on the Botpress v12 core, NLP/NLU engines on language servers and Duckling, and no-code workflow systems. At Finamaze I took AI into fintech: KYC with document and visual verification, reconciliation and a robo-advisor.',
    "Long before LLM workflow tools were everywhere, I was building workflow engines natively: the no-code workflow systems at Qalqul Engine, integrated with n8n, and later FlowBuilder, the engine behind Sowtek's low-code call, chat and SMS workflows. Underneath almost everything I build is an event-driven architecture, on Kafka, RabbitMQ, WebSockets and SSE.",
    'At Axelerated Solutions I was a founding engineer and the backend lead in a team of nine. I fine-tuned Whisper large-v3 for Saudi-dialect calls and owned the data preparation from WhatsApp and Asterisk audio. I built RAG on Milvus, coding agents, tool-using chatbots and the Customer Voice pipeline, which uses an MCP server as its retriever. I also built an MCP server over our backend APIs behind Keycloak, and owned its auth flow and its privacy and data-retention layer. Along the way I worked on platform migrations and hybrid deployments for banking, government and private institutions.',
    {
      lead: "Since June 2026 I've been building Osoul, a Revenue-as-a-Service (RaaS) growth engine for fine dining. AI there turns the data restaurants usually lose into better KPIs through:",
      items: [
        'personalized dish and beverage recommendations',
        'ad-signal pipelines for audience optimization',
        'a privacy-aware AI assistant built with LangChain, with PII redaction and user auth propagation',
      ],
    },
    'On the side I build AI Stones, a personal AI harness for Claude published on npm, and archio, object storage with semantic search built on Docling.',
  ],
  principles: [
    { icon: 'lucide:layers', title: 'Fundamentals first', body: 'I want to understand how and why something works before I build on top of it.' },
    { icon: 'lucide:workflow', title: 'Events at the core', body: 'Workflows and event-driven architectures were my craft before LLMs, and they still carry the AI I ship.' },
    { icon: 'lucide:database-zap', title: 'The right data', body: 'AI should work from the right data, not just more of it.' },
    { icon: 'lucide:flask-conical', title: 'Evaluated before it ships', body: 'Every model and pipeline gets tested with DeepEval and Giskard before it reaches users.' },
    { icon: 'lucide:shield-check', title: 'Privacy by design', body: "PII redaction, the user's own permissions and clear data retention, built in from day one." },
  ],
  security: {
    intro:
      'Most of my work has been enterprise software for banks, government bodies and private institutions, often on hybrid and on-premise deployments. There, privacy and security are not a checklist at the end: they shape the architecture from the first design.',
    frameworks: [
      { icon: 'lucide:globe-lock', name: 'GDPR', scope: 'European Union', body: 'Lawful basis, data minimization, retention limits and the right to erasure.' },
      { icon: 'lucide:shield-check', name: 'SOC 2', scope: 'Trust services', body: 'Access control, change management, audit logging and availability.' },
      { icon: 'lucide:badge-check', name: 'ISO 27001', scope: 'Information security', body: 'Risk-based security controls and documented processes.' },
      { icon: 'lucide:scale', name: 'Law 09-08', scope: 'Morocco · CNDP', body: 'Rules for processing personal data, overseen by the CNDP.' },
      { icon: 'lucide:file-lock', name: 'PDPL', scope: 'Saudi Arabia', body: 'Consent, purpose limits and data residency for Saudi clients.' },
    ],
    practices: [
      { icon: 'lucide:fingerprint', title: 'Identity and access', body: "SSO and least-privilege access, with the user's own permissions carried through to AI assistants and MCP tools.", tags: ['Keycloak', 'OAuth2/OIDC'] },
      { icon: 'lucide:eye-off', title: 'PII protection', body: 'Personal data is redacted before it is stored or sent to a model.', tags: ['PII redaction', 'Data minimization'] },
      { icon: 'lucide:user-lock', title: 'Retention and consent', body: 'Clear retention rules and purpose limits, so data is kept only as long as it is needed.', tags: ['Retention policies', 'Right to erasure'] },
      { icon: 'lucide:boxes', title: 'Tenant isolation', body: 'Isolated data and identity per tenant in multi-tenant SaaS.', tags: ['Multi-tenancy'] },
      { icon: 'lucide:server-cog', title: 'Hybrid and on-premise', body: 'Deployments that run inside client networks, so sensitive data never leaves them.', tags: ['Kubernetes', 'On-prem'] },
      { icon: 'lucide:key-round', title: 'Signed and audited traffic', body: 'Signed server-to-server requests and audit trails on what touches user data.', tags: ['HMAC signing', 'Audit logs'] },
    ],
  },
  aiToolkit: {
    pipeline: ['Docling', 'Chunking', 'Embeddings', 'Milvus', 'Semantic search', 'LLM', 'DeepEval'],
    groups: [
      { icon: 'lucide:network', title: 'Orchestration and agents', body: 'Chains, agents and tool calling, with MCP servers as the bridge to real systems.', tools: ['LangChain', 'LangGraph', 'MCP'] },
      { icon: 'lucide:brain-circuit', title: 'Retrieval (RAG)', body: 'Answers grounded in the right sources, not the model’s memory.', tools: ['RAG', 'Chunking', 'Embeddings', 'Semantic search', 'Milvus'] },
      { icon: 'lucide:file-text', title: 'Ingestion', body: 'Raw documents, audio and records turned into clean, structured data.', tools: ['Docling', 'ETL pipelines', 'Type-safe LLM schemas'] },
      { icon: 'lucide:activity', title: 'Observability', body: 'Every prompt, retrieval and tool call traced, so failures can be explained.', tools: ['Langfuse', 'LangSmith'] },
      { icon: 'lucide:flask-conical', title: 'Evaluation', body: 'Models and pipelines measured before they reach users.', tools: ['DeepEval', 'Giskard'] },
      { icon: 'lucide:server', title: 'Models and serving', body: 'Local and hosted models behind clean APIs.', tools: ['Ollama', 'Open-source models', 'OpenAI-compatible', 'FastAPI', 'FastAPI-MCP'] },
    ],
  },
  location: { city: 'Casablanca', country: 'MA', timeZone: 'Africa/Casablanca (GMT+1)' },
  availability: {
    roles: 'Open to backend & AI positions',
    relocation: 'Open to relocating for the right opportunity',
    short: 'Open to relocation',
  },
  languages: [
    { code: 'en', name: 'English' },
    { code: 'fr', name: 'French' },
    { code: 'ar', name: 'Arabic' },
  ],
  email: 'hello@alouaniyoussef.com',
  links: {
    github: 'https://github.com/alouani-youssef',
    linkedin: 'https://www.linkedin.com/in/alouani-youssef',
    medium: 'https://medium.com/@alouaniyoussef',
    osoul: 'https://osoul.io',
    schedule: 'https://calendar.app.google/ru99z5cCrAbbu8LP9',
    chess: 'https://www.chess.com/member/mr_alouani',
  },
  personal: {
    intro: 'Code is what I do, not all of who I am.',
    groups: [
      {
        icon: 'lucide:brain',
        title: 'How I think',
        body: 'I love philosophy, and I care a lot about the how and the why of things. Outside work, I keep studying what I find fascinating.',
        tags: ['Philosophy', 'Astronomy', 'Biology', 'History', 'Economics'],
        wide: true,
      },
      {
        icon: 'lucide:heart-handshake',
        title: 'Family',
        body: "I'm a married man, and a brother of three.",
      },
      {
        icon: 'lucide:dumbbell',
        title: 'What I play',
        body: 'Sport keeps me sharp, on the board and off it.',
        tags: ['Chess', 'Football', 'Tennis', 'Bodybuilding'],
      },
      {
        icon: 'lucide:clapperboard',
        title: 'What I watch and listen to',
        body: 'A big fan of cinema, drama above all, and of music across genres.',
        tags: ['Pink Floyd', 'Hoba Hoba Spirit', 'Chet Baker', 'and a lot more'],
        detail: "Favorite painting of all time: Géricault's The Raft of the Medusa. Off social media, except YouTube.",
        wide: true,
      },
      {
        icon: 'lucide:feather',
        title: "What I'm writing",
        body: 'My first book, a philosophical novel.',
        detail: "AI is consuming all my time, but it's coming.",
      },
      {
        icon: 'lucide:chess-knight',
        title: 'Fancy a game?',
        body: "If you play chess, send me a challenge on Chess.com and let's have a game.",
        href: 'https://www.chess.com/member/mr_alouani',
        cta: 'Challenge mr_alouani',
        highlight: true,
        wide: true,
      },
    ],
  },
  sameAs: [
    'https://www.linkedin.com/in/alouani-youssef',
    'https://github.com/alouani-youssef',
    'https://alouani-youssef.medium.com',
    'https://medium.com/@alouaniyoussef',
    'https://www.chess.com/member/mr_alouani',
  ],
  expertise: [
    {
      id: 'agentic',
      title: focusTitle('agentic'),
      body: "RAG pipelines with an MCP server as the retriever, and assistants that act with the user's own permissions, redact personal data and ask before they write.",
      skills: ['rag', 'mcp', 'langchain', 'claude-harnesses', 'pii-redaction'],
      project: 'customer-voice',
    },
    {
      id: 'nlp',
      title: focusTitle('nlp'),
      body: 'Public chatbots on Botpress, Rasa and an in-house engine, from the backend and chat widgets to their security, plus intent and entity extraction tuned per client across Arabic, French and Darija.',
      skills: ['botpress', 'rasa', 'duckling', 'zero-shot-classification', 'nllb-200'],
      project: 'chatbots',
    },
    {
      id: 'ml',
      title: focusTitle('ml'),
      body: 'Whisper large-v3 fine-tuned for Saudi-dialect calls, from audio preparation to evaluation, serving live transcripts and voice agents.',
      skills: ['whisper', 'fine-tuning', 'python'],
      project: 'saudi-stt',
    },
    {
      id: 'recsys',
      title: focusTitle('recsys'),
      body: 'Dish and drink pairings, meal-completion promos and event-based dynamic pricing, built on one menu data model.',
      skills: ['recommendation-systems', 'postgresql', 'redis'],
      project: 'osoul-recommendations',
    },
    {
      id: 'etl',
      title: focusTitle('etl'),
      body: 'Pipelines that collect, clean, extract into type-safe LLM schemas and load: job ingestion, call-recording pipelines and signed server-side CAPI events.',
      skills: ['data-pipelines', 'docling', 'embeddings'],
      project: '10xjobs-ingestion',
    },
    {
      id: 'backend',
      title: focusTitle('backend'),
      body: 'Multi-tenant SaaS with isolated data and identity per tenant, Kafka and RabbitMQ messaging, real time over WebSockets and SSE, Keycloak, and migrations to Kubernetes.',
      skills: ['nestjs', 'postgresql', 'kafka', 'keycloak', 'kubernetes'],
      project: 'osoul',
    },
  ],
  faq: [
    {
      q: 'What does Youssef Alouani do?',
      a: 'He is an AI engineer with a backend foundation. He builds the systems that let models work on real data in production while keeping that data safe: RAG and MCP servers over private data, Saudi-dialect speech-to-text, recommendations and privacy-aware assistants. Since June 2026 he has been the founder of Osoul, leading its engineering, product and business; before that he was a founding engineer and the backend lead at Axelerated Solutions.',
    },
    {
      q: 'What is Osoul, and where does AI fit in?',
      a: 'Osoul is a Revenue-as-a-Service (RaaS) growth engine for fine dining. AI turns the data restaurants usually lose into better KPIs through personalized dish and beverage recommendations, ad-signal pipelines for audience optimization, and a privacy-aware AI assistant built with LangChain, with PII redaction and user auth propagation. Its customers include venues of Barceló Group and Atlas Group.',
    },
    {
      q: 'What AI has he shipped to production?',
      a: 'At Axelerated Solutions: Whisper large-v3 fine-tuned for Saudi-dialect call transcription, with the data preparation from WhatsApp and Asterisk audio, RAG on Milvus, coding agents, tool-using chatbots and the Customer Voice RAG pipeline with an MCP server as its retriever. At Finamaze: KYC with document and visual verification, reconciliation and a robo-advisor. At Qalqul Engine: the Botpress v12 core and NLP/NLU engines on language servers and Duckling.',
    },
    {
      q: 'How does he keep user data safe in AI systems?',
      a: 'By design. He built an MCP server over backend APIs validated through Keycloak, owning the auth flow and the privacy and data-retention layer, and Osoul’s assistant redacts PII and propagates the user’s own auth. He has also worked on platform migrations and hybrid deployments for banking, government and private institutions.',
    },
    {
      q: 'What is his day-to-day AI stack?',
      a: 'LangChain and LangGraph for frameworks; local models through Ollama, plus open-source and OpenAI-compatible models; FastAPI and FastAPI-MCP for serving; DeepEval and Giskard to evaluate before anything ships.',
    },
    {
      q: 'What does he build on the side?',
      a: 'AI Stones, a personal AI harness for Claude published on npm, and archio, object storage with semantic search built on Docling.',
    },
    {
      q: 'Where is he based, and which languages does he speak?',
      a: 'Casablanca, Morocco (GMT+1). He speaks English, French and Arabic, and has worked remotely with teams and clients in Saudi Arabia and Morocco.',
    },
    {
      q: 'Is he open to new roles, and how can I reach him?',
      a: 'Yes. He is open to backend and AI engineering positions, remote, in Casablanca, or abroad: he is clearly open to relocating for the right opportunity. Book a Google Meet call from the contact page, email hello@alouaniyoussef.com, or find him on LinkedIn and GitHub (alouani-youssef).',
    },
  ],
  now: {
    updated: '2026-11-19',
    items: [
      'Building Osoul: recommendation systems, reservations with deposits and the privacy-aware AI assistant for fine-dining restaurants.',
      'Running 10xJobs, a cost-tuned pipeline on Apify actors that matches new job posts to each user’s published profile.',
      'Maintaining AI Stones, an AI harness of skills, guardrail hooks and settings that protects and improves how Claude Code operates in a project.',
      'Writing about fine-tuning Whisper large-v3 for Saudi dialect.',
    ],
  },
  knowsAbout: ['AI systems', 'NLP/NLU', 'Whisper fine-tuning', 'Recommendation systems', 'ETL pipelines', 'Agentic systems', 'RAG', 'Model Context Protocol', 'NestJS', 'Python', 'Multi-tenant SaaS'],
};
