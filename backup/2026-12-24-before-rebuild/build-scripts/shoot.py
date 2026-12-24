import asyncio, sys, json
from playwright.async_api import async_playwright
URL = "http://127.0.0.1:8765/fortuneteller.html"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--autoplay-policy=no-user-gesture-required"])
        errs = []
        for name, vp, mobile in (("desk", {"width": 1440, "height": 900}, False), ("phone", {"width": 390, "height": 844}, True)):
            ctx = await b.new_context(viewport=vp, device_scale_factor=1 if not mobile else 2, is_mobile=mobile, has_touch=mobile)
            pg = await ctx.new_page()
            async def fonts_css(route): await route.fulfill(path="/tmp/ftfonts/serve/fonts.css", content_type="text/css")
            async def font_file(route): await route.fulfill(path="/tmp/ftfonts/serve/" + route.request.url.rsplit("/", 1)[1], content_type="font/woff2")
            await pg.route("https://fonts.googleapis.com/**", fonts_css); await pg.route("**/__fonts/*", font_file); pg.on("console", lambda m: errs.append(f"{name} console {m.type}: {m.text}") if m.type in ("error", "warning") else None)
            pg.on("pageerror", lambda e: errs.append(f"{name} pageerror: {e}")); pg.on("requestfailed", lambda r: errs.append(f"{name} failed: {r.url}"))
            pg.on("response", lambda r: errs.append(f"{name} {r.status}: {r.url}") if r.status >= 400 else None)
            await pg.goto(URL, wait_until="networkidle"); await pg.wait_for_timeout(1500)
            # scroll through so lazy images load
            H = await pg.evaluate("document.body.scrollHeight")
            for y in range(0, H, 600): await pg.evaluate(f"window.scrollTo(0,{y})"); await pg.wait_for_timeout(120)
            await pg.evaluate("window.scrollTo(0,0)"); await pg.wait_for_timeout(800)
            for sec in ("top", "reading", "spread", "band", "posters", "videos", "follow"):
                el = await pg.query_selector(f"#{sec}")
                if el:
                    await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(500)
                    await el.screenshot(path=f"/tmp/ft/shot_{name}_{sec}.jpg", quality=70, type="jpeg")
            await pg.screenshot(path=f"/tmp/ft/shot_{name}_full.jpg", full_page=True, quality=55, type="jpeg")
            # play Witch Blair from the spread and open its lyrics
            await pg.evaluate("document.querySelector('#spread').scrollIntoView()"); await pg.wait_for_timeout(300)
            await pg.click('#acts [data-play="3"]'); await pg.wait_for_timeout(1500)
            st = await pg.evaluate("({title:document.getElementById('nowTitle').textContent,num:document.getElementById('nowNum').textContent,src:document.getElementById('player').currentSrc,dur:document.getElementById('player').duration,karaoke:!document.getElementById('karaoke').hidden})")
            errs.append(f"{name} after play 3: {json.dumps(st)}")
            await pg.click('#nowLyrics'); await pg.wait_for_timeout(700)
            await pg.screenshot(path=f"/tmp/ft/shot_{name}_lyrics_witch.jpg", quality=70, type="jpeg")
            await pg.click('[data-act="lyclose"]'); await pg.wait_for_timeout(300)
            await pg.click('#acts [data-play="1"]'); await pg.wait_for_timeout(1500)
            await pg.evaluate("const p=document.getElementById('player'); p.currentTime=139.5;"); await pg.wait_for_timeout(1500)
            st = await pg.evaluate("({title:document.getElementById('nowTitle').textContent,src:document.getElementById('player').currentSrc,dur:document.getElementById('player').duration,karaoke:!document.getElementById('karaoke').hidden,k:document.getElementById('kLine').textContent})")
            errs.append(f"{name} after play 1: {json.dumps(st)}")
            await pg.screenshot(path=f"/tmp/ft/shot_{name}_playing_frank.jpg", quality=70, type="jpeg")
            await ctx.close()
        await b.close()
        print("\n".join(errs) or "no errors")
asyncio.run(main())
