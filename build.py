import re
L=open('/home/claude/sahantrident/deima-travels/index.html').read().split('\n')
blk=lambda a,b:'\n'.join(L[a-1:b])
explore=blk(171,197).replace('<section class="band explore" id="explore">','<section class="band explore worldOnly" id="explore">',1)
explore=explore.replace('<p class="eyebrow">Explore the world</p><h2>Where to next?</h2>','<span class="kick">Spin the planet</span><h2>Explore <span class="grad">the world</span></h2><p class="lead" style="color:#b9c8e6;margin-top:8px">Drag the globe, tap a highlighted country, build a multi-stop route.</p>')
packs=blk(199,223).replace('<section class="band packs" id="packages">','<section class="band dark packs" id="packages">')
packs=packs.replace('<div class="packHead"><div><p class="eyebrow">Tour packages</p><h2>Ready-made trips</h2><p class="lead">Fixed dates, flights sorted. Tap for the full itinerary.</p></div></div>','<div class="packHead"><div><span class="kick" id="packKick">Smart packages</span><h2 id="packT">Curated trips for <span class="grad">every explorer</span></h2><p class="lead" id="packL">Fixed dates, flights sorted. Tap for the full itinerary and map.</p></div><button class="btn ghost" type="button" data-sheet="">Ask for a custom trip <svg><use href="#i-arrow"/></svg></button></div>')
packs=packs.replace('<form class="cq" id="cq" novalidate>','<form class="cq worldOnly" id="cq" novalidate>')
studio=blk(225,300); ad=blk(388,390)
# dotted world (very rough) for the app band
W=["                                                  ",
   "      xxxxxxxx        xxx      xxxxxxxxxxxxxx     ",
   "   xxxxxxxxxxxxx     xx      xxxxxxxxxxxxxxxxxx   ",
   "    xxxxxxxxxxx           xxxxxxxxxxxxxxxxxxxxx   ",
   "     xxxxxxxx           xxxxxxxxxxxxxxxxxxxxx     ",
   "      xxxxx            xxxxxxxx xxxxxxxxxxxx      ",
   "        xxx            xxxxxxxx   xxxxxxxx  x     ",
   "          xxxx          xxxxxx     xx  x    xx    ",
   "          xxxxxx         xxxxx          xx  xxx   ",
   "           xxxxx         xxxx              xxxxx  ",
   "           xxxx           xx               xxxx   ",
   "           xx                                     "]
dots=''.join(f'<circle cx="{8+x*7.8:.1f}" cy="{20+y*22:.1f}" r="2.6"/>' for y,row in enumerate(W) for x,c in enumerate(row) if c=='x')
dots=f'<g fill="#9cc6ff" opacity=".55">{dots}</g><path d="M40 210 C 140 60, 260 60, 370 150" fill="none" stroke="#1E90FF" stroke-width="2" stroke-dasharray="5 7"/>'
suit='''<svg viewBox="0 0 360 340" class="suit"><ellipse cx="180" cy="318" rx="160" ry="14" fill="#e9dcc0"/>
<rect x="150" y="40" width="60" height="40" rx="12" fill="none" stroke="#c9961a" stroke-width="10"/>
<rect x="90" y="74" width="180" height="236" rx="26" fill="#FFC93C"/><rect x="90" y="74" width="180" height="236" rx="26" fill="url(#sg)"/>
<defs><linearGradient id="sg" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient></defs>
<g stroke="#d9a21b" stroke-width="6" stroke-linecap="round"><path d="M130 96v196M180 96v196M230 96v196"/></g>
<circle cx="115" cy="318" r="11" fill="#33415e"/><circle cx="245" cy="318" r="11" fill="#33415e"/>
<g transform="rotate(-10 70 250)"><rect x="34" y="190" width="86" height="120" rx="8" fill="#0A2463"/><circle cx="77" cy="236" r="18" fill="none" stroke="#e6c27a" stroke-width="3"/><path d="M59 236h36" stroke="#e6c27a" stroke-width="3"/><text x="77" y="285" text-anchor="middle" fill="#e6c27a" font-family="Montserrat" font-weight="800" font-size="11">PASSPORT</text></g>
<ellipse cx="270" cy="92" rx="78" ry="22" fill="#e2b874"/><path d="M220 92c0-30 22-46 50-46s50 16 50 46" fill="#eccb8f"/><path d="M221 86c30 8 68 8 98 0" stroke="#0A2463" stroke-width="8" fill="none"/>
<g transform="translate(250 230)"><rect width="96" height="66" rx="12" fill="#1f2937"/><rect x="58" y="-10" width="26" height="14" rx="4" fill="#1f2937"/><circle cx="48" cy="34" r="22" fill="#374151"/><circle cx="48" cy="34" r="13" fill="#1E90FF"/><circle cx="43" cy="29" r="4" fill="#fff" opacity=".7"/></g></svg>'''
s=open('index.src.html').read()
explorein=blk(173,194)
cq=blk(203,220).replace('<form class="cq" id="cq" novalidate>','<form class="cq" id="cq" novalidate>')
s=s.replace('{{MOTIFS}}',open('motifs.part').read())
for k,v in dict(SPRITE=open('sprite.part').read(),EXPLOREIN=explorein,PACKGRID=blk(202,202),CQ=cq,XM=blk(197,197),PKM=blk(223,223),STUDIO=studio,AD=ad,SUITCASE=suit).items():
    s=s.replace('{{%s}}'%k,v)
s=s.replace(' <g id="ic" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">\n','').replace(' </g>\n</svg>','</svg>',1)
s=re.sub(r'<span class="grad">(.*?)</span>',r'<em>\1</em>',s)
open('index.html','w').write(s);print(len(s))
