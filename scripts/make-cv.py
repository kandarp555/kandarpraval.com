"""CV PDF generator. Run: python scripts/make-cv.py  -> public/cv/Kandarp-Raval-CV.pdf
Text yahin badlo. Phone number jaan-boojh ke nahi hai (public site)."""
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable, ListFlowable, ListItem
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.units import mm
INK=colors.HexColor('#141412'); INK2=colors.HexColor('#46463f'); ACC=colors.HexColor('#c2361b'); LINE=colors.HexColor('#d9d6cd')
doc=SimpleDocTemplate('public/cv/Kandarp-Raval-CV.pdf',pagesize=A4,leftMargin=16*mm,rightMargin=16*mm,topMargin=13*mm,bottomMargin=11*mm,
  title='Kandarp Raval - CV',author='Kandarp Raval',subject='SEO Specialist CV',keywords='Kandarp Raval, SEO Specialist, Gujarat')
S=lambda **k: ParagraphStyle('x',fontName=k.pop('f','Helvetica'),fontSize=k.pop('s',9.5),leading=k.pop('l',13),textColor=k.pop('c',INK2),**k)
name=S(f='Helvetica-Bold',s=21,l=24,c=INK); sub=S(s=10.5,l=14,c=INK); contact=S(s=8.8,l=12)
h=S(f='Helvetica-Bold',s=10,l=13,c=ACC,spaceBefore=7,spaceAfter=3); body=S()
def H(t): return [Paragraph(t.upper(),h), HRFlowable(width='100%',thickness=0.6,color=LINE,spaceAfter=4)]
def B(items): return ListFlowable([ListItem(Paragraph(i,body),leftIndent=10,value='•') for i in items],bulletType='bullet',start='•',leftIndent=10,bulletFontSize=8,bulletColor=ACC)
def row(l,r,w='74%'):
    t=Table([[Paragraph(l,S(c=INK)),Paragraph(r,S(alignment=2,s=8.8))]],colWidths=[w,f'{100-int(w[:-1])}%'])
    t.setStyle(TableStyle([('LEFTPADDING',(0,0),(-1,-1),0),('RIGHTPADDING',(0,0),(-1,-1),0),('BOTTOMPADDING',(0,0),(-1,-1),2)])); return t
st=[Paragraph('Kandarp Raval',name), Paragraph('SEO Specialist',sub), Spacer(1,3),
 Paragraph('Kalol, Gujarat, India &nbsp;·&nbsp; hello@kandarpraval.com &nbsp;·&nbsp; kandarpraval.com &nbsp;·&nbsp; linkedin.com/in/kandarp-raval',contact)]
st+=H('Summary')+[Paragraph('SEO specialist with almost three years of hands-on work. Built and managed 100+ websites across 10+ industries, including lead generation networks that ran on organic search alone. One car rental network earned 2.2 million Google impressions in six months and brought 1,500+ calls a month, with no ads. Adapted content for AI search (AEO and GEO). Comfortable owning the full chain: content, design, SEO, client work and call quality.',body)]
st+=H('Experience')+[row('<b>Digital Marketing &amp; Growth Executive</b>, NoovaTek, Ahmedabad (US-based startup)','Dec 2023 - Aug 2026'),B([
 'Built and managed 100+ websites, including networks of 30+ sites each (CarRentals91, BrokerSampark). Nine car rental sites earned 36,500 clicks from Google in six months.',
 'Signed up 700+ car rental partners and 65+ rehabilitation centres across India, and built the CRM that managed them (PHP, with AI assistance).',
 'Ran a two-month lead generation pilot with Astral: 6+ plumbing websites led by plumber91.com, delivering 20+ calls a day.',
 'Built the website and SEO for JP Hospital, Ahmedabad: 90% of pages indexed, Google impressions up 2.2x in a year.',
 'Mapped customer searches to service and location pages, refined titles and internal links, and tracked results in Google Search Console.',
 'Signed local clients on the ground, wrote content, handled revisions and support, and tested Meta ad creatives on small budgets.'])]
st+=H('Industries')+[Paragraph('Car rentals, real estate, hospitals and clinics (orthopaedics, dental, IVF, eye care and more), addiction rehab, plumbing, electricians, manufacturing and packaging, astrology, insurance and legal.',body)]
st+=H('Projects')+[B(['<b>kandarpraval.com</b>: my own site and open SEO experiment. Custom-built with Astro on Cloudflare; 100 on all four PageSpeed categories; English, Hindi and Gujarati. Ranked #1 for my name within hours of launch.',
 '<b>Nityamani B2B ordering system</b>: dealer app (Android and web) and admin panel for a family business. Live and in use.',
 '<b>Kalol King</b>: a digital map game for my hometown, launching January 2027.'])]
sk=Table([[Paragraph('<b>SEO</b><br/>Technical &amp; local SEO, keyword research, on-page, schema, AEO / GEO, Search Console',body),
           Paragraph('<b>Web &amp; growth</b><br/>HTML, CSS, JavaScript, Astro, Core Web Vitals, lead generation, Meta Ads',body)]],colWidths=['50%','50%'])
sk.setStyle(TableStyle([('LEFTPADDING',(0,0),(-1,-1),0),('RIGHTPADDING',(0,0),(-1,-1),8),('VALIGN',(0,0),(-1,-1),'TOP')]))
st+=H('Skills')+[sk]
st+=H('Education')+[row('<b>B.Tech, Information &amp; Communication Technology</b>, Adani Institute of Infrastructure Engineering, Ahmedabad &nbsp;·&nbsp; GPA 7.46/10','2020 - 2024','80%')]
st+=H('Languages')+[Paragraph('Gujarati, Hindi, English',body)]
doc.build(st)
