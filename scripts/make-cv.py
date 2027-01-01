"""CV PDF generator (HTML -> Chrome -> PDF).

  python scripts/make-cv.py            public/cv/Kandarp-Raval-CV.pdf  (website wala, bina phone number)
  CV_PHONE="+91 ..." python scripts/make-cv.py out.pdf   (sirf applications ke liye, repo mein mat rakhna)

Text yahin badlo. Font: TeX Gyre Adventor (Century Gothic jaisa, free): apt install fonts-texgyre.
"""
import base64, html, io, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

def font(weight):
    """OTF -> TrueType, taaki PDF mein text saaf dikhe aur ATS use theek padhe."""
    from fontTools.ttLib import TTFont, newTable
    from fontTools.pens.cu2quPen import Cu2QuPen
    from fontTools.pens.ttGlyphPen import TTGlyphPen
    f = TTFont(f'/usr/share/texmf/fonts/opentype/public/tex-gyre/texgyreadventor-{weight}.otf')
    glyphs, order = f.getGlyphSet(), f.getGlyphOrder()
    out = {}
    for g in order:
        pen = TTGlyphPen(glyphs)
        glyphs[g].draw(Cu2QuPen(pen, 1.0, reverse_direction=True))
        out[g] = pen.glyph()
    f['loca'], f['glyf'] = newTable('loca'), newTable('glyf')
    f['glyf'].glyphOrder, f['glyf'].glyphs = order, out
    del f['CFF ']
    m = f['maxp']; m.tableVersion = 0x00010000
    for k in ('maxZones', 'maxTwilightPoints', 'maxStorage', 'maxFunctionDefs', 'maxInstructionDefs', 'maxStackElements', 'maxSizeOfInstructions', 'maxComponentElements'): setattr(m, k, 0)
    m.maxZones = 1
    f['post'].formatType = 3.0
    f.sfntVersion = '\x00\x01\x00\x00'
    for n in f['name'].names:
        if n.nameID in (1, 3, 4, 6, 16): n.string = f'KDCVSans-{weight}'
    b = io.BytesIO(); f.save(b)
    return base64.b64encode(b.getvalue()).decode()

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'public/cv/Kandarp-Raval-CV.pdf'
PHONE = os.environ.get('CV_PHONE', '')
SITE = 'https://kandarpraval.com'
link = lambda url, text: f'<a href="{url}">{text}</a>'

contact = [link(SITE, 'kandarpraval.com')]
if PHONE: contact.append(html.escape(PHONE))
contact += [link('mailto:hello@kandarpraval.com', 'hello@kandarpraval.com'), link('https://www.linkedin.com/in/kandarp-raval', 'linkedin.com/in/kandarp-raval')]

ul = lambda items, cls='': f'<ul class="{cls}">' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>'
section = lambda title, body: f'<section><h2>{title}</h2>{body}</section>'

BODY = ''.join([
 section('Summary', '<p>SEO specialist who builds websites from scratch, writes the content and manages SEO across travel, healthcare, real estate, manufacturing and local services. Built and managed 100+ websites in almost three years. One car rental network brought <b>1,500+ calls a month</b> from organic search, with no ads. Also runs Meta ads, makes the creatives, and works face to face with clients.</p>'),
 section('Experience', '<p class="job"><b>FREELANCE SEO &amp; WEB CONSULTANT</b> | 09/2026 - Present</p>' + ul([
  f'Nityamani: built a wholesale ordering app, now designing its online shop. Built {link(SITE, "kandarpraval.com")} in three languages and a free {link(SITE + "/ai-search-checker", "AI Search Checker")}, with AI assistance.']) + '<p class="job" style="margin-top:5pt"><b>DIGITAL MARKETING &amp; GROWTH EXECUTIVE</b> | 12/2023 - 08/2026<br><b>NoovaTek - Ahmedabad</b></p>' + ul([
  'Built and managed <b>100+ local lead-gen websites</b> end to end: content, on-page and technical SEO, AEO/GEO and client handling.',
  'Matched customer searches to service and location pages, and tracked results in Google Search Console.',
  'Built the CRM that matched callers to partners (PHP, with AI assistance), and signed up 700+ car rental partners.',
  'Ran <b>Meta ads</b> for clients, mostly lead campaigns on small budgets: audience, form, copy and creatives. Some Google Ads work.',
  'Visited shops, offices and clinics, handed out pamphlets, pitched, negotiated and signed new clients.',
  'Handled client briefs, changes and support, assigned tasks to the team and followed them through.'])),
 section('Key Work', ul([
  f'<b>{link(SITE + "/work/carrentals91", "CarRentals91")}:</b> nine car rental sites earned 2.2 million Google impressions and 36,500 clicks in six months.',
  f'<b>{link(SITE + "/work/jp-hospital", "JP Hospital, Ahmedabad")}:</b> website and SEO. 90% of pages indexed, and Google impressions up 2.2x in a year.',
  f'<b>{link(SITE + "/work/google-spam-update-august-2026", "Traffic drop analysis")}:</b> why three large sites lost 97% of their Google visibility in one day, and a fourth did not.',
  f'<b>{link(SITE + "/work/lead-generation-website-networks", "Multi-site networks")}:</b> 30+ car rental sites, 30+ real estate sites (BrokerSampark), a 10-site rehab network and 6+ plumbing sites, including a pilot with Astral.',
  f'<b>{link(SITE + "/work/meta-ads-for-local-businesses", "Meta ads")}:</b> how I set up lead campaigns and fix poor-quality leads.'])),
 section('Skills', ul(['Technical, on-page and local SEO', 'Keyword research', 'AEO and GEO (AI search)', 'Structured data and Core Web Vitals', 'Meta Ads, Google Ads', 'Ad creatives (Canva, AI tools)', 'Landing pages and lead generation', 'Google Search Console, Ahrefs', 'HTML, CSS, JavaScript, Astro', 'Client pitching and negotiation'], 'two')),
 section('Education', '<p><b>Adani Institute of Infrastructure Engineering - Ahmedabad | B.Tech</b><br>Information &amp; Communication Technology, 2020 - 2024 | GPA: 7.46/10</p>'),
 '<p class="langs"><b>Languages:</b> Gujarati, Hindi, English</p>',
])

PAGE = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Kandarp Raval - SEO Specialist CV</title>
<meta name="author" content="Kandarp Raval"><style>
@font-face {{ font-family: CV; font-weight: 400; src: url(data:font/ttf;base64,{font('regular')}) }}
@font-face {{ font-family: CV; font-weight: 700; src: url(data:font/ttf;base64,{font('bold')}) }}
@page {{ size: A4; margin: 0 }}
* {{ box-sizing: border-box; margin: 0; padding: 0 }}
body {{ width: 210mm; height: 297mm; font: 9pt/14.6pt CV, "Century Gothic", sans-serif; color: #2d3133; font-variant-ligatures: none; -webkit-print-color-adjust: exact }}
header {{ background: #343a3e; color: #fff; text-align: center; padding: 20pt 0 13pt }}
header::before {{ content: ""; display: block; width: 162pt; height: 1.2pt; background: #e9dcdc; margin: 0 auto 13pt }}
h1 {{ font-size: 42pt; line-height: 46pt; font-weight: 700; letter-spacing: -.3pt }}
.role {{ font-size: 11.5pt; line-height: 16pt; margin-top: 2pt; letter-spacing: .4pt }}
.contact {{ font-size: 8.9pt; margin-top: 9pt }}
a {{ color: inherit; text-decoration: none }}
main {{ padding: 4pt 42pt 0 }}
section {{ margin-top: 14pt; padding-top: 7pt; position: relative }}
section::before {{ content: ""; position: absolute; top: 0; left: 0; width: 80pt; height: .9pt; background: #dccfcf }}
h2 {{ font-size: 13.5pt; line-height: 20pt; font-weight: 700; color: #343a3e }}
b {{ font-weight: 700; color: #111 }}
ul {{ list-style: none }}
li {{ padding-left: 19pt; position: relative }}
li::before {{ content: "•"; position: absolute; left: 4pt }}
li b a {{ text-decoration: underline; text-decoration-color: #b9aeae; text-underline-offset: 2pt }}
.two {{ columns: 2; column-gap: 20pt }}
.langs {{ margin-top: 7pt }}
</style></head><body><header><h1>Kandarp Raval</h1><p class="role">SEO Specialist</p><p class="contact">{" &nbsp;|&nbsp; ".join(contact)}</p></header><main>{BODY}</main></body></html>'''

with sync_playwright() as p:
    chrome = next((c for c in ('/usr/bin/google-chrome', '/usr/bin/chromium') if Path(c).exists()), None)
    b = p.chromium.launch(executable_path=chrome, args=['--no-sandbox'])
    g = b.new_page()
    g.set_content(PAGE)
    g.evaluate('document.fonts.ready')
    OUT.parent.mkdir(parents=True, exist_ok=True)
    g.pdf(path=str(OUT), format='A4', print_background=True, prefer_css_page_size=True, tagged=True)
    b.close()
print('✓', OUT)
