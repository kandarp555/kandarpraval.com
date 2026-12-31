#!/usr/bin/env node
/**
 * npm run ship                     -> safai, check, commit, push
 * npm run ship -- "commit message" -> apna message
 *
 * Message na do to research/log.md ki aakhri entry commit message banti hai.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const say = (s) => console.log(s);

// 1. Zip galti se src/ ke andar khul gaya ho to wo duplicate copy hatao
if (existsSync('src/package.json') && existsSync('src/astro.config.mjs') && existsSync('src/src')) {
  for (const f of ['src', 'public', 'research', 'docs', 'scripts', 'worker', '.github', '.gitignore', 'LICENSE', 'README.md', 'astro.config.mjs', 'lighthouserc.json', 'package.json', 'wrangler.jsonc']) rmSync(join('src', f), { recursive: true, force: true });
  say('✓ src/ ke andar se duplicate project hata diya');
}

// 2. Purana khaali draft
const old = 'src/content/work/seo-network-lead-gen.md';
if (existsSync(old) && readFileSync(old, 'utf8').includes('[KD')) { rmSync(old); say('✓ purana khaali draft hata diya'); }

// 3. Apne notes repo mein nahi, sirf computer pe
if (git('ls-files', 'docs/working-notes.md')) { git('rm', '--cached', '-q', 'docs/working-notes.md'); say('✓ docs/working-notes.md ab sirf tumhare computer pe hai'); }

// 4. Koi placeholder public na ho
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const bad = ['src/content', 'src/pages', 'src/views', 'src/i18n', 'research'].flatMap(walk).filter((f) => /\.(md|astro|ts)$/.test(f) && /\[KD[\]:]/.test(readFileSync(f, 'utf8')));
if (bad.length) { say(`✗ Placeholder [KD] mila, ruk gaya:\n  ${bad.join('\n  ')}`); process.exit(1); }

// 5. Commit aur push
git('add', '.');
if (!git('status', '--porcelain')) { say('Kuch naya nahi hai. Site already up to date.'); process.exit(0); }
const last = readFileSync('research/log.md', 'utf8').trim().split('\n').filter((l) => /^- \d{4}-/.test(l)).pop() ?? '';
const [, kind = 'Update', text = 'site'] = last.replace(/^- /, '').split(' | ');
const auto = `${kind[0]}${kind.slice(1).toLowerCase()}: ${text.replace(/[`*]/g, '').split(/[.:] /)[0]}`;
const msg = process.argv[2] ?? (auto.length > 72 ? `${auto.slice(0, 69)}...` : auto);
git('commit', '-q', '-m', msg);
execFileSync('git', ['push'], { stdio: 'inherit' });
say(`✓ Ship ho gaya: ${msg}`);
