"""Update fortuneteller.html to the 12-song album (I Guess the Fortune Teller Was Right…)."""
import re, json, hashlib, html
P = "/home/claude/laylmusichub/fortuneteller.html"
s = open(P).read()
def rep(old, new, count=1):
    global s
    n = s.count(old); assert n == count, (n, old[:90]); s = s.replace(old, new)
def rid(name): return hashlib.md5(name.encode()).hexdigest()
TRACKS = [  # title, seconds, title art, audio, tarot card, nowbar object, reading line
 ("Boo", 213.2, "site4-boo.jpg", "m4-boo.mp4", "deck4-card01.webp", "deck4-card01.webp", "Boo! (Not you!) Boo! (Someone new!)"),
 ("Frankenstein", 199.64, "site4-frankenstein.jpg", "m4-frankenstein.mp4", "deck4-card02.webp", "deck4-card02.webp", "Dead or alive, zombies for life."),
 ("Frog in a Prince Suit", 209.56, "site4-frog.jpg", "m4-frog-in-a-prince-suit.mp4", "deck4-card03.webp", "deck4-card03.webp", "You are not as cute as your brain computes."),
 ("Witch Blair", 234.4, "site4-witch.jpg", "m4-witch-blair.mp4", "deck4-card04.webp", "deck4-card04.webp", "No, I’m fine. I just lied."),
 ("Bye Bye Birdie", 234.28, "site4-birdie.jpg", "m4-bye-bye-birdie.mp4", "deck4-card05.webp", "deck4-card05.webp", "Funny how you love me when I’m nonchalant-y."),
 ("So Board", 212.88, "site4-soboard.jpg", "m4-so-board.mp4", "deck4-card06.webp", "deck4-card06.webp", "If it points to no, then I guess I’ll know."),
 ("Blame the Moon", 278.96, "site4-moon.jpg", "m4-blame-the-moon.mp4", "deck4-card07.webp", "deck4-card07.webp", "We crash on purpose then pretend it’s the moon."),
 ("Friendship Autopsy", 242.12, "site4-autopsy.jpg", "m4-friendship-autopsy.mp4", "deck4-card08.webp", "deck4-card08.webp", "Thought we were chosen family."),
 ("Costume Party", 261.85, "site4-costume.jpg", "m4-costume-party.mp4", "deck4-card09.webp", "deck4-card09.webp", "Everybody came disguised. I showed up in my birthday suit."),
 ("Self Protection", 257.04, "site4-selfprot.jpg", "m4-self-protection.mp4", "deck4-card10.webp", "deck4-card10.webp", "Baby, this ain’t love. This is just your self-protection."),
 ("Why Are You Behaving Like This?", 230.44, "site4-why.jpg", "m4-why-are-you-behaving-like-this.mp4", "deck4-card11.webp", "deck4-card11.webp", "Why are you behaving like this, nana?"),
 ("If I Never Met You", 223.6, "site4-never.jpg", "m4-if-i-never-met-you-2.mp4", "deck4-card12.webp", "deck4-card12.webp", "Wish I knew who I could be if I never met you."),
 ("The Phase", 241.2, "site4-phase.jpg", "m4-the-phase.mp4", "deck4-card13-phase.webp", "deck4-card13-phase.webp", "I guess that’s what they call a phase."),
]
ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII']
COLOR = {"Boo": "#71292B", "Frankenstein": "#C53B47", "Frog in a Prince Suit": "#9D7936", "Witch Blair": "#80576E", "Bye Bye Birdie": "#3B2314",
         "So Board": "#74634E", "Blame the Moon": "#11242A", "Friendship Autopsy": "#174445", "Costume Party": "#B3596C", "Self Protection": "#2E5167",
         "Why Are You Behaving Like This?": "#C54D1B", "If I Never Met You": "#D1B993", "The Phase": "#86A775"}
def mmss(x): x = round(x); return f"{x // 60}:{x % 60:02d}"
SHOWN = {"If I Never Met You": "3:43", "The Phase": "4:02"}       # the time printed on the band's card
def length(t): return SHOWN.get(t[0], mmss(t[1]))
total = mmss(sum(t[1] for t in TRACKS))
ALT = {"Boo": "Lilac putting on red lipstick, reflected in a phone screen", "Frankenstein": "a stitched green hand holding a martini",
       "Frog in a Prince Suit": "Asmar in a tuxedo with a frog for a bow tie", "Witch Blair": "a ringed hand holding a white lily",
       "Bye Bye Birdie": "Lilac and a small bird", "So Board": "Lilac at a Ouija board with a ghostly hand",
       "Blame the Moon": "the title written across a full moon", "Friendship Autopsy": "a torn photo of friends stitched back together",
       "Costume Party": "a woman with a bob holding a smiling white mask", "Self Protection": "an eye at a brass door peephole",
       "Why Are You Behaving Like This?": "white trousers and shoes tied together by their laces", "If I Never Met You": "two faces in the lines of a palm",
       "The Phase": "Lilac looking back over her shoulder, pulling at her own shadow"}

# ---------- head ----------
rep('<title>LAY-L — I Guess the Fortuneteller Is Right…</title>', '<title>LAY-L — I Guess the Fortune Teller Was Right…</title>')
rep('<meta name="description" content="LAY-L. The album I Guess the Fortuneteller Is Right…, out 7 May 2027.">',
    '<meta name="description" content="LAY-L’s new album, I Guess the Fortune Teller Was Right… Thirteen songs, thirteen tarot cards. Draw one and listen.">')
rep('<meta property="og:title" content="LAY-L — I Guess the Fortuneteller Is Right…">', '<meta property="og:title" content="LAY-L — I Guess the Fortune Teller Was Right…">')
rep('<meta property="og:url" content="https://lay-l.com/">', '<meta property="og:url" content="https://lay-l.com/fortuneteller.html">')
rep('<meta property="og:description" content="The album from LAY-L, out 7 May 2027. First single Voodoo Doll, 22 January 2027.">',
    '<meta property="og:description" content="The new album from LAY-L. Thirteen songs, thirteen tarot cards. Draw one and listen.">')
rep('<meta property="og:image" content="https://lay-l.com/brand/og-image.jpg">', '<meta property="og:image" content="https://lay-l.com/brand/og-fortune-teller.jpg">')
rep('<meta name="twitter:title" content="LAY-L — I Guess the Fortuneteller Is Right…">', '<meta name="twitter:title" content="LAY-L — I Guess the Fortune Teller Was Right…">')
rep('<meta name="twitter:image" content="https://lay-l.com/brand/og-image.jpg">', '<meta name="twitter:image" content="https://lay-l.com/brand/og-fortune-teller.jpg">')

# ---------- styles: new title size, one spread of twelve, no single ----------
rep('.hero-art{margin:0;line-height:0;width:min(88vw,860px)}', '.hero-art{margin:0;line-height:0;width:min(86vw,600px)}')
rep('@media (max-width:700px){.hero-art{width:calc(100vw - 32px) !important;padding:0 !important}}',
    '@media (max-width:700px){.hero-art{width:calc(100vw - 72px) !important;padding:0 !important}}')
rep('.spread-card{transform:', '.act-all{padding-top:64px}\n.act-all .act-cards{grid-template-columns:repeat(6,minmax(0,1fr));gap:48px 30px;padding:0}\n@media (max-width:1100px){.act-all .act-cards{grid-template-columns:repeat(4,minmax(0,1fr))}}\n@media (max-width:700px){.act-all{padding-top:40px}.act-all .act-cards{grid-template-columns:1fr 1fr;gap:28px 16px}}\n.vision{grid-column:1/-1;position:relative;margin:28px 0 4px;padding:16px;border-radius:16px;background:var(--c);color:var(--fg);display:grid;grid-template-columns:minmax(0,2.3fr) minmax(220px,1fr);gap:28px;align-items:end;box-shadow:0 22px 44px -22px rgba(16,16,19,.6);animation:vision-pop .42s cubic-bezier(.2,.8,.2,1) both;transform-origin:var(--x,50%) 0}\n.vision.still{animation:none}\n.vision::before{content:"";position:absolute;top:-9px;left:var(--x,50%);width:20px;height:20px;background:var(--c);transform:translateX(-50%) rotate(45deg);border-radius:3px}\n.vision img{display:block;width:100%;height:auto;aspect-ratio:1400/788;object-fit:cover;border-radius:9px}\n.vision-cap{display:flex;flex-direction:column;gap:10px;padding:0 10px 6px 0}\n.vision-no{font-size:12px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase;opacity:.85}\n.vision-t{font-family:"Bodoni Moda",serif;font-weight:700;font-size:clamp(28px,3vw,44px);line-height:1;letter-spacing:-.5px}\n.vision-q{font-family:"Bodoni Moda",serif;font-style:italic;font-size:18px;line-height:1.35;opacity:.92}\n.vision-acts{display:flex;gap:10px;flex-wrap:wrap;padding-top:6px}\n.vision-b{cursor:pointer;text-decoration:none;background:transparent;color:inherit;border:2px solid currentColor;border-radius:999px;padding:9px 18px;font:700 13px "Inter Tight",system-ui,sans-serif}\n.vision-b:hover{background:var(--fg);color:var(--c) !important;border-color:var(--fg) !important}\n@keyframes vision-pop{from{opacity:0;transform:translateY(-14px) scale(.97)}to{opacity:1;transform:none}}\n@media (max-width:900px){.vision{grid-template-columns:1fr;gap:14px;padding:12px}.vision-cap{padding:0 6px 6px}}\n@media (prefers-reduced-motion:reduce){.vision{animation:none}}\n.spread-card{transform:')
single_css = re.search(r"/\* --- single: type collision --- \*/\n(?:\.single[^\n]*\n|@media[^\n]*single[^\n]*\n)+", s).group(0)
s = s.replace(single_css, "")

rep('.lyp-body p.gapb{margin-top:26px}', '.lyp-body p.gapb{margin-top:26px}\n.lyp-body.static{padding:28px 22px 44px}\n.lyp-body.static p,.lyp-body.static p:hover{color:#F9D9A6;cursor:default}')

# ---------- hero ----------
rep('LAY-L · The album · 7 May 2027</p>', 'LAY-L · The new album</p>')
rep('<img src="brand/album-title-cream.png" width="2113" height="651" alt="I Guess the Fortuneteller Is Right…" fetchpriority="high">',
    '<img src="brand/album-title-2027-cream.png" width="869" height="492" alt="I Guess the Fortune Teller Was Right…" fetchpriority="high">')

# ---------- marquee ----------
MQ = [("Boo! (Not you!)", 0, 60.52), ("It’s alive!", 1, 139.48), ("We crash on purpose then pretend it’s the moon", 6, 57.81),
      ("Bon appétit", 2, 194.35), ("Thought we were chosen family", 7, 17.09), ("Funny how you love me when I’m nonchalant-y", 4, 61.0),
      ("If it points to no", 5, 81.98), ("I showed up in my birthday suit", 8, 92.14), ("This is just your self-protection", 9, 65.45),
      ("Why are you behaving like this, nana?", 10, 1.01)]
def run(hidden):
    tab = ' tabindex="-1"' if hidden else ''
    items = "".join(f'<button type="button" class="mq-l" data-lyric="{html.escape(l, quote=True)}" data-song="{i}" data-at="{a}"{tab}>{html.escape(l, quote=False)}</button><span class="mq-s" aria-hidden="true">✦</span>' for l, i, a in MQ)
    return f'<span class="mq-run"{" aria-hidden=\"true\"" if hidden else ""}>{items}</span>'
old_runs = re.search(r'<span class="mq-run">.*?</span></span>\n<span class="mq-run" aria-hidden="true">.*?</span></span>\n', s, re.S).group(0)
s = s.replace(old_runs, run(False) + "\n" + run(True) + "\n")
rep('.layl-marquee{animation:layl-marquee 60s linear infinite}', '.layl-marquee{animation:layl-marquee 84s linear infinite}')

# ---------- spread header ----------
rep('<img src="site2-cover.jpg" alt="Album cover: the four members of LAY-L" style="width: 148px; height: 148px;',
    '<img src="site4-cover.jpg" alt="Album cover: Lilac, Lattam, Yamm and Asmar looking up into a crystal ball" style="width: 148px; height: 148px;')
rep('The spread · 14 cards · 54:30', f'The spread · {len(TRACKS)} cards · {total}')

# ---------- remove the single ----------
single = re.search(r'<section id="single" class="single".*?</section>\n\n', s, re.S).group(0); s = s.replace(single, "")

# ---------- gallery ----------
PATTERN = ["g-l g-end", "g-s g-start", "g-m g-center", "g-s g-end g-vcap", "g-l g-start", "g-m g-center", "g-s g-end",
           "g-l g-start g-vcap", "g-m g-end", "g-s g-center", "g-m g-start", "g-l g-end g-vcap", "g-m g-center"]
figs = []
for i, t in enumerate(TRACKS):
    title = t[0]
    figs.append(f'<figure class="g-it {PATTERN[i]}"><img src="{t[2]}" alt="{html.escape(title, quote=True)}: title artwork, {ALT[title]}" loading="lazy" width="1400" height="788">'
                f'<figcaption><span class="g-no">LAYL–{i + 1:03d}</span><span class="g-t">{html.escape(title, quote=False)}</span><span class="g-m">Track {ROMAN[i]} · {length(t)}</span>'
                f'<button type="button" class="g-play" data-play="{i}" aria-label="Play {html.escape(title, quote=True)}">▸ Play</button></figcaption></figure>')
gal = re.search(r'(<div class="g-strip" id="gStrip"[^>]*>\n)(.*?)(\n</div>\n<div class="g-progress")', s, re.S)
head = ('<figure class="g-it g-xl g-start"><img src="site4-cover.jpg" alt="Album cover: Lilac, Lattam, Yamm and Asmar looking up into a crystal ball, under the title" loading="lazy" width="1254" height="1254">'
        '<figcaption><span class="g-no">LAYL–000</span><span class="g-t">The cover</span><span class="g-m">I Guess the Fortune Teller Was Right…</span></figcaption></figure>\n'
        '<div class="g-note g-center" aria-hidden="true"><span class="g-big">13</span><span class="g-vert">songs · thirteen title cards · one reading</span></div>\n'
        '<figure class="g-it g-l g-end g-vcap"><img src="posters-p-band.jpg" alt="The four members of LAY-L around a star: Asmar with a guitar, Yamm with a bass, Lattam with drumsticks and Lilac at the microphone" loading="lazy" width="1400" height="788"><figcaption><span class="g-no">LAYL–P01</span><span class="g-t">The four readers</span></figcaption></figure>\n')
s = s[:gal.start(2)] + head + "\n".join(figs) + s[gal.end(2):]

rep("name: 'I Guess the Fortuneteller Is Right\\u2026', line: 'The album on 12", "name: 'I Guess the Fortune Teller Was Right\\u2026', line: 'The album on 12")

rep('poster="v1-poster2.jpg" src="v1-ball-teaser2.mp4" aria-label="LAY-L album teaser playing inside a crystal ball"',
    'poster="v1-poster4.jpg" src="v1-ball-loop4.mp4" aria-label="The four members of LAY-L, then the album title, inside a crystal ball"')
rep('<img src="band-ball2.webp" alt="" aria-hidden="true"', '<img src="band-ball3.webp" alt="" aria-hidden="true"')   # glass without the dark blob over the title
rep('id="soundBtn" class="ball-sound">', 'id="soundBtn" class="ball-sound" hidden>')      # the new ball loop is silent
rep('poster="vid-teaser-poster.jpg" src="vid-album-teaser.mp4"', 'poster="vid-teaser-poster.jpg" src="vid-album-teaser-30.mp4"')
rep('36 seconds on a mountaintop, then the ghosts arrive. Sound on.', 'Thirty seconds on a mountaintop, then the ghosts arrive. Sound on.')

rep('style="width: 100%; aspect-ratio: 720 / 1073; object-fit: contain; display: block; filter: drop-shadow(12px 12px 0 #F52B7B);"',
    'style="width: 100%; aspect-ratio: 600 / 1289; object-fit: contain; display: block; filter: drop-shadow(12px 12px 0 #F52B7B);"')
rep('<div class="draw-wrap" style="flex: 0 1 360px; margin: 0 auto;">', '<div class="draw-wrap" style="flex: 0 1 300px; margin: 0 auto;">')

# ---------- footer ----------
rep('Voodoo Doll lands Friday 22 January 2027 on Spotify, Apple Music, YouTube Music and Anghami. Until then, every song plays right here.',
    'Every song on the album plays right here, before it plays anywhere else.')

# ---------- script data ----------
MAP = json.loads(re.search(r"const MAP=(\{.*?\});", s).group(1))
for t in TRACKS:
    for f in t[2:6]: MAP.setdefault(rid(f), f)
MAP[rid("site4-cover.jpg")] = "site4-cover.jpg"
for k, v in list(MAP.items()):
    if v == "v1-ball-teaser2.mp4": MAP[k] = "v1-ball-loop4.mp4"
    if v == "v1-poster2.jpg": MAP[k] = "v1-poster4.jpg"
    if v == "band-ball2.webp": MAP[k] = "band-ball3.webp"
    if v == "vid-album-teaser.mp4": MAP[k] = "vid-album-teaser-30.mp4"
s = re.sub(r"const MAP=\{.*?\};", lambda m: "const MAP=" + json.dumps(MAP, ensure_ascii=False) + ";", s, count=1)
s = re.sub(r"const OBJ=\[.*?\];", lambda m: "const OBJ=[" + ",".join(f"'{rid(t[5])}'" for t in TRACKS) + "];", s, count=1)
s = re.sub(r"const CARDS=\[.*?\];", lambda m: "const CARDS=[" + ",".join(f"'{rid(t[4])}'" for t in TRACKS) + "];", s, count=1)
rows = ",\n".join(f"      [{json.dumps(t[0], ensure_ascii=False)}, '{length(t)}', '{rid(t[2])}', '{rid(t[3])}', {json.dumps(t[6], ensure_ascii=False)}, '{COLOR[t[0]]}', {json.dumps(t[0] + ': ' + ALT[t[0]], ensure_ascii=False)}]" for t in TRACKS)
s = re.sub(r"const T=\[\n.*?\n    \];", lambda m: "const T=[\n" + rows + "\n    ];", s, count=1, flags=re.S)

# ---------- script logic ----------
rep("let cur=null, drawn=10;", "let cur=null, drawn=Math.floor(Math.random()*T.length), openCard=null, shownVision=null, visionScroll=false;")
rep("const tracks=T.map((r,i)=>({title:r[0],len:r[1],audio:B(r[3]),line:r[4],num:R[i],card:B(CARDS[i]),obj:B(OBJ[i])}));",
    "const tracks=T.map((r,i)=>({title:r[0],len:r[1],art:B(r[2]),audio:B(r[3]),line:r[4],color:r[5],alt:r[6],slug:r[0].toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),num:R[i],card:B(CARDS[i]),obj:B(OBJ[i])}));\n"
    "/* text colour with the better contrast on a song colour */\n"
    "const lin=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}, Lum=h=>{const n=parseInt(h.slice(1),16);return .2126*lin(n>>16)+.7152*lin(n>>8&255)+.0722*lin(n&255)};\n"
    "const onColor=h=>{const L=Lum(h), cream=(Lum('#F9D9A6')+.05)/(L+.05), ink=(L+.05)/(Lum('#101013')+.05);return cream>=ink?'#F9D9A6':'#101013'};")
old_acts = re.search(r"function renderActs\(\)\{\n  const acts=.*?\n  \$\('acts'\)\.innerHTML=acts\.map\(a=>`<div class=\"act\">.*?`\+\n   tracks\.slice\(a\[2\],a\[3\]\)\.map\(\(t,j\)=>\{const i=a\[2\]\+j,on=i===cur;(return `.*?`)\}\)\.join\(''\)\+`</div></div>`\)\.join\(''\);\n\}", s, re.S)
assert old_acts, "renderActs not found"
card_tpl = old_acts.group(1)
new_acts = ("function renderActs(){\n  const R=[-4,2.5,-1.5,3.5,-2.5,1.5,-3,2], Y=[0,34,-8,22,6,40,-4,18];\n"
            "  $('acts').innerHTML=`<div class=\"act act-all\"><div class=\"act-cards\">`+\n   tracks.map((t,i)=>{const on=i===cur;" + card_tpl + "}).join('')+`</div></div>`;\n"
            "  placeVision();\n}\n"
            "/* the song's artwork pops open under the row of the card you pressed */\n"
            "function placeVision(){\n"
            "  if(openCard===null){ shownVision=null; return; }\n"
            "  const g=document.querySelector('#acts .act-cards'); if(!g) return; const cards=[...g.querySelectorAll('.spread-card')];\n"
            "  const cols=getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length||1, end=Math.min(cards.length-1,Math.floor(openCard/cols)*cols+cols-1);\n"
            "  const t=tracks[openCard], v=document.createElement('div'); v.className='vision'+(shownVision===openCard?' still':''); shownVision=openCard;\n"
            "  v.setAttribute('role','region'); v.setAttribute('aria-label',t.title+', the artwork');\n"
            "  v.style.setProperty('--c',t.color); v.style.setProperty('--fg',onColor(t.color));\n"
            "  v.innerHTML=`<img src=\"${t.art}\" alt=\"${esc(t.alt)}\" width=\"1400\" height=\"788\"><div class=\"vision-cap\"><span class=\"vision-no\">Track ${t.num} · ${t.len}</span><span class=\"vision-t\">${esc(t.title)}</span><span class=\"vision-q\">“${esc(t.line)}”</span><span class=\"vision-acts\"><a href=\"lyrics.html#${t.slug}\" class=\"vision-b\">Lyrics</a><button type=\"button\" class=\"vision-b\" data-act=\"visionClose\">Close</button></span></div>`;\n"
            "  cards[end].after(v); visionCols=cols;\n"
            "  const gr=g.getBoundingClientRect(), cr=cards[openCard].getBoundingClientRect(); v.style.setProperty('--x',((cr.left+cr.width/2-gr.left)/gr.width*100).toFixed(2)+'%');\n"
            "  if(visionScroll){ visionScroll=false; let y=0; for(let el=v; el; el=el.offsetParent) y+=el.offsetTop; const nb=$('nowbar'), bar=nb.hidden?0:nb.offsetHeight+16+(innerWidth<=700&&!$('karaoke').hidden?26:0), pad=24, h=v.offsetHeight, room=innerHeight-bar-2*pad; let to=scrollY; if(h>room||y-pad<scrollY) to=y-pad; else if(y+h>scrollY+innerHeight-bar-pad) to=y+h-(innerHeight-bar-pad); if(Math.abs(to-scrollY)>2) scrollTo({top:to,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}); }\n"
            "}\n"
            "let visionT=0, visionCols=0; window.addEventListener('resize',()=>{ if(openCard===null) return; clearTimeout(visionT); visionT=setTimeout(()=>{ const g=document.querySelector('#acts .act-cards'); const c=g?getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length:0; if(c!==visionCols){ visionCols=c; shownVision=openCard; renderActs(); } },150); });")
s = s.replace(old_acts.group(0), new_acts)
rep("""  if(firstDraw){ $('drawKick').textContent='Your first card is our first single'; $('drawnMeta').textContent='Track '+t.num+', '+t.title+' · out Friday 22 January 2027'; }
  else { $('drawKick').textContent='The crystal ball says'; $('drawnMeta').textContent='From track '+t.num+', '+t.title+' · '+t.len; } }""",
    """  $('drawKick').textContent='The crystal ball says'; $('drawnMeta').textContent='From track '+t.num+', '+t.title+' · '+t.len; }""")
rep("for(let i=0;i<14;i++) if(i!==drawn) deck.push(i);", "for(let i=0;i<tracks.length;i++) if(i!==drawn) deck.push(i);")
rep("const nextIdx=()=>cur===null?0:(cur+1)%14;", "const nextIdx=()=>cur===null?0:(cur+1)%tracks.length;")
rep("if(k==='playAll') play(0); else if(k==='playVoodoo') play(10); else if(k==='playDrawn') play(drawn);", "if(k==='playAll') play(0); else if(k==='playDrawn') play(drawn);\n  else if(k==='visionClose'){ openCard=null; renderActs(); }")
rep("const p=e.target.closest('[data-play]'); if(p){play(+p.dataset.play);return;}",
    "const p=e.target.closest('[data-play]'); if(p){ const i=+p.dataset.play;\n    if(p.classList.contains('spread-card')){ if(openCard===i){ openCard=null; renderActs(); return; } openCard=i; visionScroll=true; if(cur===i){ renderActs(); return; } }\n    play(i); return; }")
rep("const NOTE={'Voodoo Doll pre-save':['Pre-save Voodoo Doll','Pre-save opens soon. Leave your email and we’ll send you the link the moment it’s live, then the song on 22 January.']};", "const NOTE={};")
rep("$('ndlgK').textContent=n.includes('pre-save')?'First single':'The shop';", "$('ndlgK').textContent='The shop';")
rep("""  $('lypBody').innerHTML=L?L.map((l,i)=>'<p data-i="'+i+'"'+(i&&l.t-L[i-1].e>1.5?' class="gapb"':'')+'>'+l.w.map(w=>'<span>'+esc(w[0])+'</span>').join(' ')+'</p>').join(''):'<p>No lyrics for this one.</p>';""",
    """  const S=(window.LYRICS_TEXT||{})[cur]; $('lypBody').classList.toggle('static',!L&&!!S);
  $('lypBody').innerHTML=L?L.map((l,i)=>'<p data-i="'+i+'"'+(i&&l.t-L[i-1].e>1.5?' class="gapb"':'')+'>'+l.w.map(w=>'<span>'+esc(w[0])+'</span>').join(' ')+'</p>').join('')
    :S?S.map((l,i)=>l?'<p'+(i&&!S[i-1]?' class="gapb"':'')+'>'+esc(l)+'</p>':'').join(''):'<p>No lyrics for this one.</p>';""")
rep('loading="lazy" width="720" height="1073" style="width: 100%; height: auto; aspect-ratio: 720 / 1073; object-fit: contain;', 'loading="lazy" width="600" height="1289" style="width: 100%; height: auto; aspect-ratio: 600 / 1289; object-fit: contain;')
# Removed at the user's request: the "made with AI tools" line (band section and footer).
rep('\n<p style="margin: 0; font-size: 15px; max-width: 360px; line-height: 1.5;">LAY-L is an animated band, made with AI tools and directed by people.</p>', '')
rep('\n<span>LAY-L is an animated band made with AI tools, directed by people.</span>', '')

# ---------- members: the new tarot cards (Dec 2026) ----------
MEMBERS = [  # name, role, arcana, old asset id, new file, w, h, alt, accent, line
 ("Lilac", "Lead vocal", "II · The High Priestess", "fc7dcc50eccf873c18c4f312dcb9a948", "member-lilac.webp", 749, 1100,
  "Lilac as The High Priestess, card II: long purple hair, gold hoops and a crescent-moon book under a full moon", "#C9A4E0", "Never forgets. Keeps the pins."),
 ("Asmar", "Guitar, vocal", "XIII · Death", "2e262753e8336227d6246ed24823443d", "member-asmar.webp", 749, 1100,
  "Asmar as Death, card XIII: green hair under a black cap, a white lily in his hand, ruins and ravens behind an eclipse", "#9DB07F", "Pulled the Death card. Shrugged."),
 ("Yamm", "Bass", "I · The Magician", "0e89cd1ce10a794e8f268718cf4a19f0", "member-yamm.webp", 907, 1100,
  "Yamm as The Magician, card I: cream headwrap and robes, one hand raised in a gold swirl over a chalice, sword and pentacle", "#D9B26A", "Already saw how this ends."),
 ("Lattam", "Drums", "IX · The Hermit", "19831b338b929d3a304159659cdb5bd8", "member-lattam.webp", 907, 1100,
  "Lattam as The Hermit, card IX: spiky hair and a mask, holding up a lantern with a star inside, a raven at his side", "#8FA6D9", "Says nothing. Reads everything."),
]
MAPX = json.loads(re.search(r"const MAP=(\{.*?\});", s).group(1))
for m in MEMBERS: assert m[3] in MAPX, m[0]; MAPX[m[3]] = m[4]
s = re.sub(r"const MAP=\{.*?\};", lambda _: "const MAP=" + json.dumps(MAPX, ensure_ascii=False) + ";", s, count=1)
js = "const MEMBERS=[\n" + ",\n".join(
    "        { name: %s, role: %s, arcana: %s, img: B('%s'), ar: %.4f, w: %d, h: %d, alt: %s, accent: '%s', line: %s }"
    % (json.dumps(n), json.dumps(r), json.dumps(a, ensure_ascii=False), i, w / h, w, h, json.dumps(alt, ensure_ascii=False), acc, json.dumps(line, ensure_ascii=False))
    for n, r, a, i, f, w, h, alt, acc, line in MEMBERS) + "\n      ];"
s, n = re.subn(r"const MEMBERS=\[.*?\n\s*\];", lambda _: js, s, count=1, flags=re.S); assert n == 1
assert s.count("$('members').outerHTML=") == 1
i = s.find("$('members').outerHTML="); j = s.find(".join('');", i) + len(".join('');")
s = s[:i] + ("$('members').outerHTML=MEMBERS.map((m,i)=>`<div class=\"member\" style=\"--r:${i%2?1.5:-1.5}deg;--ar:${m.ar}\">"
             "<img src=\"${m.img}\" alt=\"${esc(m.alt)}\" width=\"${m.w}\" height=\"${m.h}\" loading=\"lazy\" decoding=\"async\">"
             "<span class=\"member-name\">${m.name}</span><span class=\"member-role\" style=\"color: ${m.accent};\">${m.role}</span>"
             "<p style=\"margin: 0; font-size: 15px; line-height: 1.5;\">${esc(m.line)}</p></div>`).join('');") + s[j:]
BAND_CSS = """/* --- band: four tarot cards on one table (equal heights, each card keeps its own shape) --- */
.band-grid{display:flex;gap:28px;align-items:flex-start}
.member{position:relative;display:flex;flex-direction:column;gap:12px;flex:var(--ar) 1 0;min-width:0}
.member:nth-child(even){margin-top:96px}
.member img{width:100%;height:auto;aspect-ratio:var(--ar);display:block;border-radius:8px;box-shadow:0 30px 50px -28px rgba(0,0,0,.95);transition:transform .4s cubic-bezier(.3,.7,.3,1)}
.member:hover img{transform:rotate(var(--r,-1.5deg)) scale(1.02)}
.member-name{margin:10px 0 0 -.04em;font-family:'Bodoni Moda',serif;font-style:italic;font-weight:800;font-size:clamp(48px,4.6vw,72px);line-height:1;letter-spacing:-1.5px;color:#F9D9A6}
.member-role{font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase}
@media (max-width:1000px){.band-grid{flex-wrap:wrap;gap:48px 18px}.member{flex:0 0 calc(50% - 9px)}.member:nth-child(even){margin-top:56px}.member-name{font-size:44px}}
@media (max-width:560px){.member-name{font-size:36px;letter-spacing:-1px}.member-role{font-size:11px;letter-spacing:1.5px}.member p{font-size:14px !important}}"""
s, n = re.subn(r"/\* --- band: staggered editorial --- \*/.*?\.member-name\{font-size:52px\}\}", lambda _: BAND_CSS, s, count=1, flags=re.S); assert n == 1

# ---------- a lone last card (13 = 6+6+1, 4+4+4+1, 2x6+1) sits centred under the rows ----------
rep(".vision.still{animation:none}\n", ".vision.still{animation:none}\n"
    ".act-all .act-cards>.spread-card:last-of-type:nth-of-type(6n+1){grid-column:1/-1;justify-self:center;width:calc((100% - 150px)/6*var(--k,1))}\n"
    "@media (max-width:1100px){.act-all .act-cards>.spread-card:last-of-type:nth-of-type(6n+1){grid-column:auto;justify-self:stretch;width:auto}"
    ".act-all .act-cards>.spread-card:last-of-type:nth-of-type(4n+1){grid-column:1/-1;justify-self:center;width:calc((100% - 90px)/4*var(--k,1))}}\n"
    "@media (max-width:700px){.act-all .act-cards>.spread-card:last-of-type:nth-of-type(4n+1){grid-column:auto;justify-self:stretch;width:auto}"
    ".act-all .act-cards>.spread-card:last-of-type:nth-of-type(2n+1){grid-column:1/-1;justify-self:center;width:min(100%,calc((100% - 16px)/2*var(--k,1)))}}\n")

# ---------- cards of another shape (card XIII is wider than I-XII): same height as the rest, own width ----------
from PIL import Image as _Im
def _k(f):
    w, h = _Im.open("/home/claude/laylmusichub/" + f).size; k = (w / h) / (600 / 1289)
    return 1 if abs(k - 1) < 0.1 else round(k, 3)
CARD_K = [_k(t[4]) for t in TRACKS]
s, n = re.subn(r"(const CARDS=\[[^\]]*\];)", lambda m: m.group(1) + "const CARD_K=" + json.dumps(CARD_K) + ";", s, count=1); assert n == 1
rep("num:R[i],card:B(CARDS[i]),obj:B(OBJ[i])}));", "num:R[i],card:B(CARDS[i]),obj:B(OBJ[i]),k:CARD_K[i]||1}));")
rep("style=\"--r:${R[i%8]}deg;--y:${Y[(i+3)%8]}px;", "style=\"--r:${R[i%8]}deg;--y:${Y[(i+3)%8]}px;--k:${t.k};")
rep('loading="lazy" width="600" height="1289" style="width: 100%; height: auto; aspect-ratio: 600 / 1289; object-fit: contain; display: block;${on?',
    'loading="lazy" width="${Math.round(600*t.k)}" height="1289" style="width: 100%; height: auto; aspect-ratio: ${Math.round(600*t.k)} / 1289; object-fit: contain; display: block;${on?')
rep("function renderDrawn(){const t=tracks[drawn]; $('drawnCard').src=t.card;",
    "function renderDrawn(){const t=tracks[drawn]; $('drawnCard').src=t.card; $('drawnCard').style.aspectRatio=Math.round(600*t.k)+' / 1289'; $('drawnCard').parentNode.style.flexBasis=Math.round(300*t.k)+'px';")

# ---------- palette: the pink and acid green are replaced by colours from the new cards ----------
import sys; sys.path.insert(0, "/home/claude/ftbuild"); from palette import recolor, VIOLET_LT, DEEP, ERR
s = recolor(s, [
 ("#kLine span.now{color:#F52B7B}", "#kLine span.now{color:%s}" % VIOLET_LT),
 (".lyp-body p.cur span.now{color:#F52B7B}", ".lyp-body p.cur span.now{color:%s}" % VIOLET_LT),
 (".mq-l.on{color:#F52B7B}", ".mq-l.on{color:%s}" % DEEP),
 (".signup-msg.err{color:#F52B7B}", ".signup-msg.err{color:%s}" % ERR),
 (".g-no{font:700 10px/1 ui-monospace,Menlo,monospace;letter-spacing:2px;color:#F52B7B}", ".g-no{font:700 10px/1 ui-monospace,Menlo,monospace;letter-spacing:2px;color:%s}" % VIOLET_LT),
 (".g-play:hover,.g-play:focus-visible{color:#F52B7B;", ".g-play:hover,.g-play:focus-visible{color:%s;" % VIOLET_LT),
 ('<p class="shopban-k" style="color:#F52B7B">', '<p class="shopban-k" style="color:%s">' % VIOLET_LT),
 ("color: ${on?'#F52B7B':'#101013'};", "color: ${on?'%s':'#101013'};" % DEEP),
 ("#7A1E46", DEEP),
])
# Shop banner: a deep amethyst panel with cream type and gold accents instead of a flat bright block.
rep(".shopban{position:relative;overflow:hidden;background:#9A62D4;color:#101013;", ".shopban{position:relative;overflow:hidden;background:#43246E;color:#F9D9A6;")
rep("-webkit-text-stroke:2px #101013;opacity:.22;", "-webkit-text-stroke:2px #BE95EA;opacity:.22;")
rep(".shopban h2 em{display:block;color:#F9D9A6;-webkit-text-stroke:1.5px #101013;", ".shopban h2 em{display:block;color:#D9A86C;-webkit-text-stroke:0;")
rep(".shopban-k{margin:0 0 12px;", ".shopban-k{margin:0 0 12px;color:#D9A86C;")
rep(".shopban-fan:focus-visible{outline:3px solid #101013;", ".shopban-fan:focus-visible{outline:3px solid #D9A86C;")
open(P, "w").write(s)
print("ok; total", total, "; size", len(s))
