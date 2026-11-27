import { readFileSync } from 'node:fs';
import sharp from 'sharp';
const [,, html, out] = process.argv;
const h = readFileSync(html, 'utf8');
let svg = h.match(/<svg role="img"[\s\S]*?<\/svg>/)[0];
const css = `<style>text{font-family:Helvetica,Arial,sans-serif}.d-label{fill:#0f172a;font-size:13px;font-weight:600}.d-sub{fill:#64748b;font-size:11px}.d-caption{fill:#64748b;font-size:11px;text-transform:uppercase}rect{fill:#fff;stroke:#94a3b8}line,path{stroke:#94a3b8}</style>`;
svg = svg.replace(/(<svg[^>]*>)/, `$1${css}`).replace(/class="h-auto[^"]*"/, 'width="1440"');
await sharp(Buffer.from(svg), { density: 192 }).flatten({ background: '#fff' }).png().toFile(out);
