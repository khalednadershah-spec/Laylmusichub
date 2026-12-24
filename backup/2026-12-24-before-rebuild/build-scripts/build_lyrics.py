"""lyrics.html + lyrics-sync.js for the 13-song album."""
import re, json, html
R = "/home/claude/laylmusichub/"
ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII']
ORDER = [("Boo", "boo", 0), ("Frankenstein", "frankenstein", 13), ("Frog in a Prince Suit", "frog-in-a-prince-suit", 2), ("Witch Blair", "witch-blair", None),
         ("Bye Bye Birdie", "bye-bye-birdie", 12), ("So Board", "so-board", 6), ("Blame the Moon", "blame-the-moon", 5), ("Friendship Autopsy", "friendship-autopsy", 7),
         ("Costume Party", "costume-party", 1), ("Self Protection", "self-protection", 11), ("Why Are You Behaving Like This?", "why-are-you-behaving-like-this", 4),
         ("If I Never Met You", "if-i-never-met-you", None), ("The Phase", "the-phase", None)]
# ---------- the two new songs, from the band's text ----------
LABELS_NEVER = {  # the band's production directions, shortened to section names for the public page
 "Instrumental Intro": "Instrumental Intro", "Complete Instrumental Silence": "Silence – Isolated Female Vocal",
 "Instrumental Dance Break – Reproduce": "Instrumental Dance Break – Funky R&B Bass, Synth Hook, Dancehall Percussion",
 "Instrumental Dance Break – Repeat": "Instrumental Dance Break", "Final Instrumental Dance Break": "Final Instrumental Dance Break – Full R&B Dancehall Groove",
 "Instrumental Outro": "Instrumental Outro"}
def parse(path, label_map=None):
    secs = []; cur = None
    for raw in open(path).read().split("\n"):
        line = raw.strip()
        if not line or line.startswith(("Witch Blair —", "If I Never Met You —", "The Phase —", "Recording file:", "Bracketed lines")): continue
        if line.startswith("["):
            lab = line.strip("[] ").strip()
            if label_map:
                for k, v in label_map.items():
                    if lab.startswith(k): lab = v; break
            cur = [lab, []]; secs.append(cur); continue
        cur[1].append(line.replace("‘Cause", "’Cause"))
    return secs
NEWSONGS = {"witch-blair": parse("/home/claude/lyrics/Witch_Blair.txt"), "if-i-never-met-you": parse("/home/claude/lyrics/If_I_Never_Met_You.txt", LABELS_NEVER),
            "the-phase": parse("/home/claude/lyrics/The_Phase.txt")}
for k, v in NEWSONGS.items(): print(k, [(a, len(b)) for a, b in v])

# ---------- lyrics-sync.js: re-keyed to the new order, plus plain lyrics where there is no timing yet ----------
js = open(R + "lyrics-sync.js").read()
SYNC = json.loads(re.search(r"window\.LYRICS_SYNC\s*=\s*(\{.*\})\s*;?\s*$", js, re.S).group(1))
new_sync = {str(i): SYNC[str(old)] for i, (_, _, old) in enumerate(ORDER) if old is not None}
TEXT = {}
for i, (_, slug, old) in enumerate(ORDER):
    if old is None:
        lines = []
        for lab, ls in NEWSONGS[slug]:
            if not ls: continue
            if lines: lines.append("")
            lines += ls
        TEXT[str(i)] = lines
open(R + "lyrics-sync.js", "w").write("window.LYRICS_SYNC=" + json.dumps(new_sync, ensure_ascii=False, separators=(",", ":")) + ";\n"
                                     "window.LYRICS_TEXT=" + json.dumps(TEXT, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("sync keys", sorted(new_sync, key=int), "text keys", list(TEXT))

# ---------- lyrics.html ----------
s = open(R + "lyrics.html").read()
def rep(old, new, count=1):
    global s
    n = s.count(old); assert n == count, (n, old[:80]); s = s.replace(old, new)
rep('content="All 14 lyrics from LAY-L’s album I Guess the Fortuneteller Is Right…"', 'content="All 13 lyrics from LAY-L’s album I Guess the Fortune Teller Was Right…"')
rep('<meta property="og:image" content="https://lay-l.com/brand/og-image.jpg">', '<meta property="og:image" content="https://lay-l.com/brand/og-fortune-teller.jpg">')
rep('<p class="kicker">I Guess the Fortuneteller Is Right… · 14 tracks</p>', '<p class="kicker">I Guess the Fortune Teller Was Right… · 13 tracks</p>')
s = s.replace('href="index.html#', 'href="fortuneteller.html#').replace('href="index.html"', 'href="fortuneteller.html"')
# index chips
CARD_FILE = {12: ("deck4-card13-phase.webp", 851, 1244)}   # card XIII is the band's own, wider than I-XII
def card(i): return CARD_FILE[i][0] if i in CARD_FILE else f"deck4-card{i + 1:02d}.webp"
def dims(i): return (f'width="{CARD_FILE[i][1]}" height="{CARD_FILE[i][2]}" style="aspect-ratio:{CARD_FILE[i][1]}/{CARD_FILE[i][2]}"' if i in CARD_FILE else 'width="720" height="1073"')
chips = "\n".join(f'<a href="#{slug}" class="ly-chip"><img src="{card(i)}" {dims(i)} alt="" loading="lazy"><span><b>{ROMAN[i]}</b> {html.escape(t, quote=False)}</span></a>' for i, (t, slug, _) in enumerate(ORDER))
s = re.sub(r'(<nav class="ly-index" aria-label="Songs">\n).*?(\n</nav>)', lambda m: m.group(1) + chips + m.group(2), s, count=1, flags=re.S)
# articles
arts = {m.group(1): m.group(0) for m in re.finditer(r'<article id="([a-z0-9-]+)" class="ly-song">.*?</article>', s, re.S)}
print("existing articles:", list(arts))
def new_article(i, title, slug):
    body = "\n".join(f"<h3>{html.escape(lab, quote=False)}</h3>" + (("\n<p>" + "".join(f'<span class="l">{html.escape(l, quote=False)}</span>' for l in ls) + "</p>") if ls else "") for lab, ls in NEWSONGS[slug])
    return (f'<article id="{slug}" class="ly-song">\n<div class="ly-side"><img src="{card(i)}" {dims(i)} alt="Tarot card {ROMAN[i]}: {html.escape(title, quote=True)}" loading="lazy">\n'
            f'<a href="fortuneteller.html#spread" class="layl-btn ly-play">Listen on the spread</a></div>\n'
            f'<div class="ly-text"><p class="ly-num">Track {ROMAN[i]}</p><h2 class="ly-title">{html.escape(title, quote=False)}</h2>\n{body}\n'
            f'<a href="#top" class="ly-top">Back to the track list ↑</a></div>\n</article>')
out = []
for i, (title, slug, old) in enumerate(ORDER):
    if old is None: out.append(new_article(i, title, slug)); continue
    a = arts[slug]
    a = re.sub(r'<img src="deck2-card\d+\.webp" width="720" height="1073" alt="Tarot card [IVXL]+: ', f'<img src="deck4-card{i + 1:02d}.webp" width="720" height="1073" alt="Tarot card {ROMAN[i]}: ', a, count=1)
    a = re.sub(r'<p class="ly-num">Track [IVXL]+</p>', f'<p class="ly-num">Track {ROMAN[i]}</p>', a, count=1)
    out.append(a)
first = re.search(r'<div class="ly-act">', s).start(); last = s.rindex("</article>") + len("</article>")
s = s[:first] + "\n".join(out) + s[last:]
s = s.replace('width="720" height="1073"', 'width="600" height="1289"').replace("aspect-ratio:720/1073", "aspect-ratio:600/1289")
s = s.replace(".ly-chip img{width:34px;", ".ly-chip img{width:28px;").replace(".ly-song{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);", ".ly-song{display:grid;grid-template-columns:minmax(0,260px) minmax(0,1fr);")
assert "ly-act\"><span>" not in s and "deck2-card" not in s and "index.html" not in s
rep('<span>LAY-L is an animated band made with AI tools, directed by people.</span>', '')  # removed at the user's request
import sys; sys.path.insert(0, "/home/claude/ftbuild"); from palette import recolor
s = recolor(s)  # the pink and acid green are replaced by colours from the new cards
open(R + "lyrics.html", "w").write(s)
print("lyrics.html ok", len(s))
