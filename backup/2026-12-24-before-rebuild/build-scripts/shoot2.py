import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        ctx = await b.new_context(viewport={"width": 1440, "height": 900}); pg = await ctx.new_page(); errs = []
        async def fonts_css(route): await route.fulfill(path="/tmp/ftfonts/serve/fonts.css", content_type="text/css")
        async def font_file(route): await route.fulfill(path="/tmp/ftfonts/serve/" + route.request.url.rsplit("/", 1)[1], content_type="font/woff2")
        await pg.route("https://fonts.googleapis.com/**", fonts_css); await pg.route("**/__fonts/*", font_file)
        pg.on("pageerror", lambda e: errs.append(f"pageerror: {e}")); pg.on("response", lambda r: errs.append(f"{r.status}: {r.url}") if r.status >= 400 else None)
        await pg.goto("http://127.0.0.1:8765/fortuneteller.html", wait_until="networkidle")
        await pg.evaluate("document.getElementById('posters').scrollIntoView()"); await pg.wait_for_timeout(400)
        for k in range(4):
            await pg.evaluate(f"const s=document.getElementById('gStrip'); s.style.scrollBehavior='auto'; s.scrollLeft={(k + 1) * 1150}"); await pg.wait_for_timeout(900)
            await (await pg.query_selector("#posters")).screenshot(path=f"/tmp/ft/gal_{k}.jpg", quality=60, type="jpeg")
        await pg.goto("http://127.0.0.1:8765/lyrics.html", wait_until="networkidle"); await pg.wait_for_timeout(600)
        await pg.screenshot(path="/tmp/ft/lyr_top.jpg", quality=60, type="jpeg")
        for a in ("witch-blair", "if-i-never-met-you", "frankenstein"):
            await pg.evaluate(f"document.getElementById('{a}').scrollIntoView()"); await pg.wait_for_timeout(500)
            await pg.screenshot(path=f"/tmp/ft/lyr_{a}.jpg", quality=60, type="jpeg")
        links = await pg.evaluate("[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')).filter(h=>!h.startsWith('#')&&!h.startsWith('http'))")
        print("lyrics page local links:", sorted(set(links)))
        await b.close(); print("\n".join(errs) or "no errors")
asyncio.run(main())
