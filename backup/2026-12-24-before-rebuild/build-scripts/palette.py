"""Fortune teller palette (Dec 2026): the pink and acid green are replaced by colours taken from the new tarot cards."""
GOLD, VIOLET, VIOLET_LT, DEEP, ERR = "#D9A86C", "#9A62D4", "#BE95EA", "#5E2E96", "#E46A4E"
GOLD_RGB = "217,168,108"

def recolor(s, special=()):
    for old, new in special:
        assert s.count(old) == 1, ("special not found once", old, s.count(old))
        s = s.replace(old, new)
    for a, b in [("#F52B7B", VIOLET), ("#f52b7b", VIOLET), ("#ABD33F", GOLD), ("#abd33f", GOLD), ("rgba(171,211,63,", f"rgba({GOLD_RGB},"),
                 ("brand/layl-logo-pink.svg", "brand/layl-logo-gold.svg"),
                 ('href="favicon.svg"', 'href="brand/favicon-gold.svg"'), ('href="brand/favicon-32.png"', 'href="brand/favicon-gold-32.png"'),
                 ('href="brand/apple-touch-icon.png"', 'href="brand/apple-touch-icon-gold.png"'),
                 ('src="icons2-planchette.webp"', 'src="icons2-planchette-v.webp"')]:
        s = s.replace(a, b)
    u = s.upper(); assert "F52B7B" not in u and "ABD33F" not in u and "171,211,63" not in s, "leftover pink/green"
    return s
