import asyncio, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--autoplay-policy=no-user-gesture-required"])
        pg = await (await b.new_context(viewport={"width": 1280, "height": 800})).new_page()
        await pg.goto("http://127.0.0.1:8765/fortuneteller.html", wait_until="domcontentloaded")
        for i, t in ((8, 92.8), (10, 1.8), (4, 61.8), (5, 82.6), (9, 66.2), (6, 58.5)):
            await pg.evaluate(f"play({i})"); await pg.wait_for_timeout(1200)
            await pg.evaluate(f"player.currentTime={t}"); await pg.wait_for_timeout(900)
            r = await pg.evaluate("({t:document.getElementById('nowTitle').textContent, k:document.getElementById('kLine').textContent, at:player.currentTime.toFixed(2), rs:player.readyState})")
            print(i, t, json.dumps(r, ensure_ascii=False))
        await b.close()
asyncio.run(main())
