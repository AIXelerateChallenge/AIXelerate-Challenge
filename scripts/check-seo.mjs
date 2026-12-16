import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, join, relative } from 'node:path';
import { createHash } from 'node:crypto';

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(name);
  return index === -1 ? fallback : args[index + 1];
};
const root = resolve(import.meta.dirname, '..');
const dist = resolve(option('--dist', join(root, 'dist')));
const origin = 'https://aixeleratechallenge.org';
const failures = [];
const check = (condition, message) => { if (!condition) failures.push(message); };
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const files = async (dir) => {
  const entries = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map((entry) => entry.isDirectory()
    ? files(join(dir, entry.name)) : [join(dir, entry.name)]))).flat();
};
const outputPath = (pathname) => {
  const decoded = decodeURIComponent(pathname);
  if (decoded === '/') return join(dist, 'index.html');
  const path = resolve(dist, `.${decoded}`);
  if (!path.startsWith(`${dist}/`)) throw new Error('Path outside build output');
  return /\.[a-z0-9]+$/i.test(path) ? path : `${path}.html`;
};
// Astro's HTML minifier emits empty attributes such as `alt` without quotes.
// Keep those and respect the opening quote for values containing apostrophes.
const attributes = (tag) => Object.fromEntries(
  [...tag.matchAll(/([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)]
    .map((match) => [match[1], match[2] ?? match[3] ?? match[4] ?? ''])
);
const sources = [...await files(join(root, 'src')), ...await files(join(root, 'public')),
  join(root, 'astro.config.mjs'), join(root, 'package.json'), join(root, 'package-lock.json')].sort();
const sourceHashes = Object.fromEntries(await Promise.all(sources.map(async (file) => [relative(root, file), hash(await readFile(file))])));
const sourceFingerprint = hash(JSON.stringify(sourceHashes));
const expected = option('--source-fingerprint');
if (args.includes('--fingerprint')) {
  console.log(sourceFingerprint);
  process.exit(0);
}
if (expected) check(sourceFingerprint === expected, 'Sources changed after the build input fingerprint was recorded');

try {
  const sitemap = await readFile(join(dist, 'sitemap-0.xml'), 'utf8');
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  check(urls.length > 0 && new Set(urls).size === urls.length, 'Sitemap must contain unique content URLs');
  const documents = new Map();
  const outputs = {};
  for (const url of urls) {
    check(url.startsWith(`${origin}/`), `Unexpected sitemap origin: ${url}`);
    const file = outputPath(new URL(url).pathname);
    const html = await readFile(file, 'utf8');
    outputs[relative(dist, file)] = hash(html);
    documents.set(file, html);
    check([...html.matchAll(/<h1(?:\s|>)/g)].length === 1, `Expected one H1: ${url}`);
    check([...html.matchAll(/<title>([^<]+)<\/title>/g)].length === 1, `Missing/duplicate title: ${url}`);
    const metas = [...html.matchAll(/<meta\b[^>]*>/g)].map((match) => attributes(match[0]));
    check(metas.filter((meta) => meta.name === 'description' && meta.content?.trim()).length === 1, `Missing/duplicate description: ${url}`);
    check(!metas.some((meta) => meta.name === 'robots' && /noindex/i.test(meta.content)), `Content unexpectedly noindex: ${url}`);
    const canonicals = [...html.matchAll(/<link\b[^>]*>/g)].map((match) => attributes(match[0])).filter((link) => link.rel === 'canonical');
    check(canonicals.length === 1 && canonicals[0].href === url, `Canonical/sitemap mismatch: ${url}`);
    const schemas = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/g)].map((match) => JSON.parse(match[1]));
    check(schemas.some((schema) => schema['@type'] === 'EducationalOrganization'), `Missing organization schema: ${url}`);
    check(schemas.some((schema) => schema['@type'] === 'WebPage' && schema.url === url), `Missing/mismatched WebPage: ${url}`);
    for (const match of html.matchAll(/<img\b[^>]*>/g)) {
      const image = attributes(match[0]);
      check('alt' in image && Number(image.width) > 0 && Number(image.height) > 0, `Image missing alt or dimensions on ${url}: ${image.src}`);
    }
  }
  for (const [file, html] of documents) {
    const pageUrl = new URL(relative(dist, file).replace(/index\.html$/, '').replace(/\.html$/, ''), `${origin}/`);
    const references = [...html.matchAll(/<(a|img|script|link|meta)\b[^>]*>/g)].flatMap((match) => {
      const attrs = attributes(match[0]);
      if (match[1] === 'meta') return ['og:image', 'twitter:image'].includes(attrs.property ?? attrs.name) ? [attrs.content] : [];
      if (match[1] === 'img') return [attrs.src, ...(attrs.srcset?.split(',').map((candidate) => candidate.trim().split(/\s+/)[0]) ?? [])];
      return [match[1] === 'a' || match[1] === 'link' ? attrs.href : attrs.src];
    }).filter(Boolean);
    for (const reference of references) {
      const url = new URL(reference.replaceAll('&amp;', '&'), pageUrl);
      if (url.origin !== origin) continue;
      const target = outputPath(url.pathname);
      try { await stat(target); } catch { failures.push(`Broken internal reference from ${relative(dist, file)}: ${reference}`); continue; }
      if (url.hash && target.endsWith('.html')) {
        const targetHtml = documents.get(target) ?? await readFile(target, 'utf8');
        const ids = [...targetHtml.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
        check(ids.includes(decodeURIComponent(url.hash.slice(1))), `Missing anchor from ${relative(dist, file)}: ${reference}`);
      }
    }
  }
  const cohort = await readFile(outputPath('/online-ai-cohorts'), 'utf8');
  check(cohort.includes('In development') && cohort.includes('/contact?topic=cohort'), 'Cohort must disclose status and link to interest action');
  console.log(JSON.stringify({ passed: failures.length === 0, pageCount: urls.length, sourceFingerprint,
    outputs, failures, scope: 'Generated HTML metadata, JSON-LD, images, internal references, sitemap and optional source fingerprint. Not indexing, rankings, accessibility certification, or CWV.' }, null, 2));
  process.exitCode = failures.length ? 1 : 0;
} catch (error) {
  console.error(`SEO check could not complete: ${error.message}`);
  process.exitCode = 1;
}
