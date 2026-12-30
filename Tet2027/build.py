from playwright.sync_api import sync_playwright
from pathlib import Path
from PIL import Image
import random,io
random.seed(27)
s="""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 144" role="img" aria-label="Xuân Đinh Mùi 2027 — Chúc mừng năm mới">
<style>
@keyframes swing{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
@keyframes breathe{0%,100%{opacity:.32}50%{opacity:.92}}
@keyframes sway{0%,100%{transform:rotate(-1deg)}50%{transform:rotate(1.6deg)}}
@keyframes fall{0%{transform:translate(0,-12px) rotate(0deg)}45%{transform:translate(-34px,68px) rotate(150deg)}100%{transform:translate(-47px,158px) rotate(340deg)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
<radialGradient id="red" r="70%"><stop stop-color="#d83a19"/><stop offset=".62" stop-color="#a21218"/><stop offset="1" stop-color="#610821"/></radialGradient>
<radialGradient id="light"><stop stop-color="#ffbc37"/><stop offset="1" stop-color="#ff6400" stop-opacity="0"/></radialGradient>
<radialGradient id="silk"><stop stop-color="#ffca50"/><stop offset=".55" stop-color="#ff641d"/><stop offset="1" stop-color="#bb1015"/></radialGradient>
<linearGradient id="gold" x2="0" y2="1"><stop stop-color="#fffad3"/><stop offset=".65" stop-color="#ffe09a"/><stop offset="1" stop-color="#ffae48"/></linearGradient>
<clipPath id="box"><rect width="900" height="144" rx="23"/></clipPath>
<g id="lantern" stroke="#ffd47a" stroke-width="1.3">
<path d="M0 -110V-32M0 30v23m-3 -12v10m6 -10v10"/>
<ellipse rx="36" ry="30" fill="url(#silk)"/>
<ellipse rx="24" ry="30" fill="none"/><ellipse rx="9" ry="30" fill="none"/>
<circle r="32" fill="url(#light)" stroke="none" style="animation:breathe 3s ease-in-out infinite"/>
<path fill="url(#gold)" d="M-13 -33h26v5h-26zM-13 28h26v5h-26z"/><circle cy="38" r="2" fill="orange"/>
</g>
<path id="petal" d="M0 1C-18 -9 -8 -24 0 -21C10 -24 16 -8 0 1" fill="url(#gold)" stroke="#ffea92" stroke-width=".6"/>
<g id="flower">"""
for i in range(5):s+=f'<use href="#petal" transform="rotate({72*i})"/>'
s+='<circle r="6" fill="#f1810d"/>'
for i in range(8):s+=f'<circle cy="4" r=".85" transform="rotate({45*i})" fill="#fff6ad"/>'
s+='</g></defs><g clip-path="url(#box)"><rect width="900" height="144" fill="url(#red)"/>'
for i in range(18,525,21):s+=f'<circle cx="450" cy="221" r="{i}" fill="none" stroke="#ffbc65" opacity=".105"/>'
for x,y,k,t in [(65,79,1,0),(132,38,.67,-2.1)]:
 s+=f'<g transform="translate({x} 0)"><g style="animation:swing 6s {t}s ease-in-out infinite"><g transform="translate(0 {y}) scale({k})"><circle r="86" fill="url(#light)" opacity=".52"/><use href="#lantern"/></g></g></g>'
s+="""
<g style="transform-origin:900px 12px;animation:sway 6s ease-in-out infinite">
<path d="M916 3Q850 58 788 78L745 110M866 39Q857 100 816 148M824 64L796 13M796 75L754 59" stroke="#61101b" stroke-width="5" fill="none"/>
<path d="M848 110Q855 77 890 72Q881 107 848 110M785 73Q762 41 737 54Q761 78 785 73M849 46Q835 19 848 8Q862 26 849 46" fill="#a2ac47"/>
"""
for x,y,k,a in [(865,36,1.23,12),(800,75,.99,-9),(838,115,.85,21),(801,23,.62,14),(751,104,.53,0)]:
 s+=f'<use href="#flower" transform="translate({x} {y}) rotate({a}) scale({k})"/>'
s+='</g>'
for i in range(50):
 x=random.randrange(900);y=random.randrange(144)
 if 210<x<690 and 20<y<122:continue
 s+=f'<g transform="translate({x} {y}) scale({random.choice([.21,.32,.5,1])})" fill="#ffdc83" style="animation:breathe 3s -{random.random()*3:.2f}s infinite"><circle r="15" fill="url(#light)" opacity=".55"/><path d="M0 -8Q1 0 6 0Q0 1 0 8Q-1 0 -6 0Q0 -1 0 -8"/></g>'
for i,x in enumerate([60,193,230,741,793,893]):
 s+=f'<g transform="translate({x} 0)"><g style="animation:fall 6s -{i*1.03}s linear infinite"><use href="#petal" transform="scale(.29 .41)" opacity=".83"/></g></g>'
s+="""
<g text-anchor="middle" fill="url(#gold)">
<text x="450" y="46" font-family="Arial" font-weight="bold" font-size="14" letter-spacing="3">XUÂN ĐINH MÙI · 2027</text>
<path d="M293 41h37l5 -3 5 3 -5 3 -5 -3M607 41h-37l-5 -3 -5 3 5 3 5 -3" stroke="#efae58"/>
<text x="450" y="100" font-family="Georgia,serif" font-size="46" font-weight="bold" style="filter:drop-shadow(0px 3px 2px #780c12)">Chúc mừng năm mới</text>
</g>
<rect x="1" y="1" width="898" height="142" rx="22" fill="none" stroke="url(#gold)" stroke-width="2"/></g></svg>"""
Path('Tet.svg').write_text(s,encoding='utf8')
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 page=b.new_page(viewport={'width':900,'height':144})
 page.set_content('<meta charset=utf-8><style>body{margin:0;background:#ffead6}</style>'+s)
 frames=[]
 for i in range(120):
  page.evaluate('(t)=>document.getAnimations().forEach(a=>{a.pause();a.currentTime=t})',50*i)
  im=Image.open(io.BytesIO(page.screenshot())).convert('RGB')
  if not i:im.save('preview.png');pal=im.quantize(256)
  frames.append(im.quantize(palette=pal,dither=0))
 frames[0].save('Tet.gif',save_all=True,append_images=frames[1:],duration=50,loop=0)
