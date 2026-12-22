# Working notes (Hinglish)

KD ki apni editing aur launch notes. Public repo ka main README English mein hai.

Personal site of **Kandarp Raval (KD)**. Built with Astro and hosted on Cloudflare. Every page is plain, fast HTML with full SEO.

---

## 1. Kaun si file kya karti hai (editing map)

| Kya badalna hai | File |
|---|---|
| Naam, tagline, email, social links, menu | `src/site.config.ts` |
| Rang, fonts, spacing (poori site ka look) | `src/styles/global.css` (top pe tokens) |
| Naya article / thought | `src/content/writings/<slug>.md` (nayi file) |
| Naya case study | `src/content/work/<slug>.md` |
| Naya Lab project | `src/content/lab/<slug>.md` |
| FAQ (Google + AI ke liye) | `src/data/faq.json` |
| Dashboard numbers (speed, Search Console) | `src/data/metrics.json` (ya `npm run metrics`) |
| Philosophy points | `src/pages/life/philosophy.astro` (top pe list) |
| Now page | `src/pages/now.astro` |
| Homepage photo | `src/assets/portrait.jpg` daal do, baaki apne aap ho jayega |
| Schema photo | `public/images/kandarp-raval.jpg` |
| Media/press photos | `public/images/media/` + list in `src/pages/media.astro` |

**Draft:** kisi bhi `.md` mein `draft: true` likho to wo sirf tumhare computer pe dikhega, live site pe nahi.

**Safety net:** title 70 chars se lamba ho ya description 50 se chhoti / 160 se lambi ho, to build fail hoga aur galti live nahi jayegi.

`[KD: ...]` aur peele "todo" box wali jagahon pe tumhe apna sach likhna hai. Search karo: `KD:`

---

## 2. Pehli baar setup (ek baar, ~30 min)

1. **Node.js 22+** install karo: https://nodejs.org (LTS)
2. **VS Code** install karo, phir extension **"Astro"**
3. Is folder mein terminal kholo:
   ```bash
   npm install
   npm run dev
   ```
4. Browser mein `http://localhost:4321` kholo. File save karte hi page refresh hota hai.

---

## 3. Launch checklist (step by step)

### A. Domain (₹, tumhara decision)
- [ ] Cloudflare account banao: https://dash.cloudflare.com
- [ ] **Domain Registration → Register Domains** → `kandarpraval.com` search karo aur kharido. Cloudflare at-cost price leta hai, renewal pe bhi markup nahi hota.
- [ ] Bonus: `kandarpraval.in` bhi le lo aur `.com` pe redirect kar do, taaki naam pe koi aur na baithe (optional)

### B. Code GitHub pe (backup + version history)
- [ ] GitHub account banao, naya **private** repo `kandarpraval.com`
- [ ] Is folder se:
  ```bash
  git init && git add . && git commit -m "Initial site"
  git branch -M main
  git remote add origin https://github.com/<username>/kandarpraval.com.git
  git push -u origin main
  ```
  Har change ka record Git mein rehta hai. Kuch bhi galat hua to purane version pe wapas ja sakte ho. Yahi tumhara backup hai.

### C. Hosting (free, Cloudflare)
- [ ] Cloudflare → **Workers & Pages → Create → Import a repository** → GitHub repo chuno
- [ ] Framework: **Astro**, build command `npm run build`, output `dist`
- [ ] Deploy hone ke baad **Custom domains** → `kandarpraval.com` aur `www.kandarpraval.com` add karo (www → root redirect)
- [ ] Ab har `git push` pe site apne aap ~1 minute mein update hogi

### D. Email
- [ ] Cloudflare → **Email → Email Routing** → `hello@kandarpraval.com` ko apne Gmail pe forward karo (free)

### E. Google
- [ ] **Search Console** → Domain property `kandarpraval.com` (DNS verify, Cloudflare mein 1 click)
- [ ] Sitemap submit: `https://kandarpraval.com/sitemap-index.xml`
- [ ] URL Inspection → homepage + about → "Request indexing"
- [ ] **Bing Webmaster Tools** → Search Console se import (ChatGPT search Bing index bhi use karta hai)
- [ ] Cloudflare → **Web Analytics** on karo (free, bina cookie ke)

### F. Identity signals (sabse important for "Kandarp Raval" search)
- [ ] LinkedIn, GitHub, Instagram, YouTube, X: har profile pe **same naam "Kandarp Raval"**, same photo, aur website link `kandarpraval.com`
- [ ] Wahi profile URLs `src/site.config.ts` → `sameAs` mein daalo
- [ ] `public/images/kandarp-raval.jpg` mein asli photo
- [ ] 1-2 short YouTube videos (intro, ya ek SEO walkthrough) → `/media` pe embed karo

### G. Launch ke baad har hafte
- [ ] 1 naya thought ya case study
- [ ] `PSI_KEY=... npm run metrics` → dashboard update → commit
- [ ] Search Console numbers `metrics.json` mein (sirf asli)
- [ ] `/now` update

---

## 4. Commands

| Command | Kya karta hai |
|---|---|
| `npm run dev` | Local preview, live reload |
| `npm run build` | Type-check + production build in `dist/` |
| `npm run preview` | Built site ko locally chalao |
| `npm run metrics` | PageSpeed scores laake dashboard update |

## 5. Rules (website ki integrity)
1. Koi fake number nahi. Data nahi hai to "Pending".
2. Purane employer ka private data ya permission ke bina naam nahi.
3. Trading pe sirf journey. Tips, calls, targets, paid strategy nahi (SEBI registration ke bina illegal).
4. AI images sirf abstract visuals ke liye. Tumhari apni photo hamesha asli.
5. Backlinks sirf genuine (profiles, guest posts, interviews, directories). Paid link schemes nahi.
