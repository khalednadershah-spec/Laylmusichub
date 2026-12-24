import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        ctx = await b.new_context(viewport={"width": 1280, "height": 900}); pg = await ctx.new_page()
        async def fonts_css(route): await route.fulfill(path="/tmp/ftfonts/serve/fonts.css", content_type="text/css")
        async def font_file(route): await route.fulfill(path="/tmp/ftfonts/serve/" + route.request.url.rsplit("/", 1)[1], content_type="font/woff2")
        await pg.route("https://fonts.googleapis.com/**", fonts_css); await pg.route("**/__fonts/*", font_file)
        await pg.goto("http://127.0.0.1:8765/lyrics.html", wait_until="networkidle")
        await pg.add_style_tag(content="html{scroll-behavior:auto!important}")
        H = await pg.evaluate("document.body.scrollHeight")
        for y in range(0, H, 700): await pg.evaluate(f"window.scrollTo(0,{y})"); await pg.wait_for_timeout(60)
        for a in ("witch-blair", "if-i-never-met-you", "frankenstein"):
            el = await pg.query_selector(f"#{a}"); await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(400)
            await el.screenshot(path=f"/tmp/ft/lyr_{a}.jpg", quality=60, type="jpeg")
        await b.close()
asyncio.run(main())
