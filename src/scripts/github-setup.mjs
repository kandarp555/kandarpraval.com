#!/usr/bin/env node
/**
 * GitHub ka poora setup ek script se.
 *
 *   npm run github            -> sirf dikhata hai kya hoga (kuch nahi badalta)
 *   npm run github -- --apply -> sach mein karta hai
 *
 * Kya karta hai:
 *  1. Safety scan: is repo ki POORI git history mein password, API key, phone number
 *     ya .env / .xlsx jaisi file to nahi. Kuch mila to repo public NAHI hoga.
 *  2. kandarpraval.com repo: public + description + website link + topics.
 *  3. Profile README: github.com/<username> pe dikhne wala intro (repo <username>/<username>).
 *  4. Baaki saare public repos (college projects, Kalol King, sab) -> private.
 *     Delete kuch nahi hota. Private repos profile pe dikhte nahi, aur kabhi bhi wapas public ho sakte hain.
 *
 * Zaroorat: GitHub CLI (gh) installed + `gh auth login` ek baar.
 * Script ko is project folder (kandarpraval.com) ke andar se hi chalao.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const APPLY = process.argv.includes('--apply');
const SITE_REPO = 'kandarpraval.com';
const SITE = {
  description: 'Source of kandarpraval.com: static Astro site on Cloudflare, built as an open SEO experiment. EN/HI/GU, JSON-LD, PageSpeed 100.',
  homepage: 'https://kandarpraval.com',
  topics: ['seo', 'technical-seo', 'astro', 'cloudflare-workers', 'json-ld', 'structured-data', 'hreflang', 'multilingual', 'ai-search', 'llms-txt', 'portfolio'],
};
const PROFILE_DESC = 'Kandarp Raval, SEO Specialist from Gujarat, India';

const c = { red: (s) => `\x1b[31m${s}\x1b[0m`, green: (s) => `\x1b[32m${s}\x1b[0m`, yellow: (s) => `\x1b[33m${s}\x1b[0m`, bold: (s) => `\x1b[1m${s}\x1b[0m` };
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { encoding: 'utf8', maxBuffer: 1024 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'], ...opts }).trim();
const tryRun = (cmd, args) => { try { return run(cmd, args); } catch { return null; } };
const step = (s) => console.log(`\n${c.bold('== ' + s)}`);
const act = (label, cmd, args) => {
  if (!APPLY) return console.log(`  [dry run] ${label}`);
  run(cmd, args);
  console.log(`  ${c.green('done')} ${label}`);
};

// ---------- 0. Tools check ----------
step('0. Tools');
if (!tryRun('gh', ['--version'])) {
  console.log(c.red('  GitHub CLI (gh) nahi mila. Install: winget install --id GitHub.cli   (phir terminal band karke dobara kholo)'));
  process.exit(1);
}
const owner = tryRun('gh', ['api', 'user', '-q', '.login']);
if (!owner) {
  console.log(c.red('  GitHub login nahi hai. Chalao: gh auth login   (GitHub.com > HTTPS > Login with a web browser)'));
  process.exit(1);
}
if (!tryRun('git', ['rev-parse', '--is-inside-work-tree'])) {
  console.log(c.red('  Ye folder git repo nahi hai. Script ko kandarpraval.com project folder ke andar se chalao.'));
  process.exit(1);
}
console.log(`  Logged in as ${c.bold(owner)}  |  mode: ${APPLY ? c.yellow('APPLY (sach mein badlega)') : 'DRY RUN (kuch nahi badlega)'}`);

// ---------- 1. Safety scan (poori history) ----------
step('1. Safety scan: poori git history');
const BAD_FILES = /(^|\/)(\.env(\..*)?|\.dev\.vars|.*\.xlsx?|.*\.pem|.*\.key|id_rsa.*|credentials.*|.*\.sqlite3?|.*\.db)$/i;
const SECRET_PATTERNS = [
  ['Razorpay key', /rzp_(live|test)_[A-Za-z0-9]{8,}/],
  ['GitHub token', /gh[pousr]_[A-Za-z0-9]{30,}/],
  ['Google API key', /AIza[0-9A-Za-z_-]{35}/],
  ['AWS key', /AKIA[0-9A-Z]{16}/],
  ['OpenAI-style key', /\bsk-[A-Za-z0-9_-]{20,}/],
  ['Private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['Password/secret in code', /(password|passwd|secret|api[_-]?key|access[_-]?token)\s*[:=]\s*["'][^"'\s]{8,}["']/i],
  ['Indian phone number', /(?<![\d.])(\+91[\s-]?)?[6-9]\d{9}(?!\d)/],
];
const findings = [];
const everFiles = new Set(run('git', ['log', '--all', '--name-only', '--format=']).split('\n').filter(Boolean));
for (const f of everFiles) if (BAD_FILES.test(f)) findings.push(`file kabhi commit hui thi: ${f}`);

const patch = run('git', ['log', '--all', '-p', '--no-color', '--no-ext-diff', '--format=@@COMMIT %h']);
let commit = '', file = '';
for (const line of patch.split('\n')) {
  if (line.startsWith('@@COMMIT ')) { commit = line.slice(9); continue; }
  if (line.startsWith('+++ b/')) { file = line.slice(6); continue; }
  if (!line.startsWith('+') || line.startsWith('+++')) continue;
  if (/package-lock\.json$|\.(svg|png|jpe?g|webp|avif|ico|pdf|woff2?)$/i.test(file)) continue;
  for (const [name, re] of SECRET_PATTERNS) {
    const m = line.match(re);
    if (m) {
      const hit = m[0];
      const masked = hit.length > 6 ? hit.slice(0, 3) + '*'.repeat(Math.min(hit.length - 5, 12)) + hit.slice(-2) : '***';
      findings.push(`${name}: ${file} (commit ${commit}) -> ${masked}`);
    }
  }
}
const uniq = [...new Set(findings)];
const SAFE = uniq.length === 0;
if (SAFE) console.log(`  ${c.green('Saaf hai.')} ${everFiles.size} files aur poori history check ki. Kuch private nahi mila.`);
else {
  console.log(c.red(`  ${uniq.length} cheezein mili. Repo public NAHI kiya jayega:`));
  uniq.slice(0, 40).forEach((f) => console.log('   - ' + f));
  console.log(c.yellow('  Ye output Claude ko bhejo. Phone/secret history se hatane ke baad hi public karenge.'));
}

// ---------- 2. Repos ki list ----------
step('2. Tumhare repos');
const repos = JSON.parse(run('gh', ['repo', 'list', owner, '--limit', '300', '--json', 'name,visibility,isFork,isArchived,pushedAt,description']));
const pad = (s, n) => (s + ' '.repeat(n)).slice(0, n);
const plan = [];
for (const r of repos) {
  const pub = r.visibility === 'PUBLIC';
  let todo = 'kuch nahi';
  if (r.name === SITE_REPO) todo = SAFE ? 'PUBLIC + details' : 'ruko (safety scan)';
  else if (r.name.toLowerCase() === owner.toLowerCase()) todo = 'profile README update';
  else if (pub && r.isFork) todo = 'FORK: haath se delete karo (fork private nahi hota)';
  else if (pub) todo = 'PRIVATE';
  plan.push({ ...r, todo });
  console.log(`  ${pad(r.name, 34)} ${pad(r.visibility.toLowerCase(), 8)} ${pad((r.pushedAt || '').slice(0, 10), 11)} -> ${todo === 'kuch nahi' ? todo : c.yellow(todo)}`);
}
if (!plan.some((r) => r.name === SITE_REPO)) console.log(c.red(`  ${SITE_REPO} repo nahi mila! Naam check karo (SITE_REPO, script ke upar).`));

// ---------- 3. Website repo ----------
step(`3. ${SITE_REPO}`);
const site = plan.find((r) => r.name === SITE_REPO);
if (site && SAFE) {
  const full = `${owner}/${SITE_REPO}`;
  act('description + website link', 'gh', ['repo', 'edit', full, '--description', SITE.description, '--homepage', SITE.homepage]);
  act(`topics: ${SITE.topics.join(', ')}`, 'gh', ['repo', 'edit', full, '--add-topic', SITE.topics.join(',')]);
  if (site.visibility !== 'PUBLIC') act('visibility -> PUBLIC', 'gh', ['repo', 'edit', full, '--visibility', 'public', '--accept-visibility-change-consequences']);
  else console.log('  pehle se public');
} else console.log('  skip');

// ---------- 4. Profile README ----------
step(`4. Profile README (${owner}/${owner})`);
const profileRepo = plan.find((r) => r.name.toLowerCase() === owner.toLowerCase());
const readme = readFileSync(new URL('./github/profile-README.md', import.meta.url), 'utf8');
if (!profileRepo) act(`repo ${owner}/${owner} banao (public)`, 'gh', ['repo', 'create', `${owner}/${owner}`, '--public', '--description', PROFILE_DESC]);
else if (profileRepo.visibility !== 'PUBLIC') act('profile repo -> PUBLIC', 'gh', ['repo', 'edit', `${owner}/${owner}`, '--visibility', 'public', '--accept-visibility-change-consequences']);
const sha = tryRun('gh', ['api', `repos/${owner}/${owner}/contents/README.md`, '-q', '.sha']);
const putArgs = ['api', '-X', 'PUT', `repos/${owner}/${owner}/contents/README.md`, '-f', 'message=Profile README', '-f', `content=${Buffer.from(readme).toString('base64')}`];
if (sha) putArgs.push('-f', `sha=${sha}`);
act('README.md upload', 'gh', putArgs);

// ---------- 5. Baaki public repos -> private ----------
step('5. Purane public repos -> private');
const toHide = plan.filter((r) => r.todo === 'PRIVATE');
if (!toHide.length) console.log('  koi nahi');
for (const r of toHide) act(`${r.name} -> private`, 'gh', ['repo', 'edit', `${owner}/${r.name}`, '--visibility', 'private', '--accept-visibility-change-consequences']);
const forks = plan.filter((r) => r.todo.startsWith('FORK'));
if (forks.length) console.log(c.yellow(`  Forks (${forks.map((f) => f.name).join(', ')}): GitHub fork ko private nahi karne deta. Settings > Delete this repository.`));

// ---------- Done ----------
step(APPLY ? 'Ho gaya' : 'Dry run khatam');
if (!APPLY) console.log('  Upar ki list sahi lage to chalao:  npm run github -- --apply');
else {
  console.log(`  Profile dekho: https://github.com/${owner}`);
  console.log('  Bas ek haath ka kaam: profile pe "Customize your pins" > kandarpraval.com tick karo (GitHub iska API nahi deta).');
  if (SAFE) console.log('  Claude ko batao "repo public ho gaya", taaki /research pe GitHub link wapas lag jaye.');
}
