#!/usr/bin/env python3
"""Renders social share images (og/*.png) and the favicons with headless Chromium.

Run from the repo root after build.py:  python3 _src/og.py
Needs: pip install playwright pillow  (and a Chromium for Playwright)
"""
import html
import io
import os
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.dirname(__file__))
from episodes import ACTS, EPISODES  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = ('<link href="https://fonts.googleapis.com/css2?family=Anton&family=Oswald:wght@500;700'
         '&family=Inter:wght@400;600&display=swap" rel="stylesheet">')
BASE_CSS = """
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#F5F0E6;color:#1a1a1a;font-family:Inter,sans-serif;overflow:hidden;position:relative}
.osw{font-family:Oswald,sans-serif;font-weight:700;text-transform:uppercase}
.anton{font-family:Anton,sans-serif;text-transform:uppercase;font-weight:400;line-height:.9}
.red{color:#FF4F00}
.frame{position:absolute;inset:28px;border:6px solid #1a1a1a}
.foot{position:absolute;left:28px;right:28px;bottom:28px;height:74px;background:#1a1a1a;color:#F5F0E6;display:flex;align-items:center;justify-content:space-between;padding:0 40px;font-family:Oswald,sans-serif;font-weight:500;text-transform:uppercase;letter-spacing:4px;font-size:22px}
.foot b{color:#FF4F00;font-weight:700}
"""


def page(inner, extra_css=""):
    return f"<!doctype html><html><head>{FONTS}<style>{BASE_CSS}{extra_css}</style></head><body>{inner}</body></html>"


def default_card():
    return page("""
<div class="frame"></div>
<div style="position:absolute;top:62px;left:0;right:0;text-align:center">
  <div class="anton" style="font-size:150px;line-height:.88">Pastor<br>Builds<br><span class="red">Apps</span></div>
</div>
<div class="foot"><span>Look at what AI can do</span><b>✦</b><span>Look at what AI can do to us</span></div>
""")


def episodes_card():
    return page("""
<div class="frame"></div>
<div style="position:absolute;top:74px;left:80px;right:80px">
  <div class="osw" style="font-size:30px;letter-spacing:6px">Pastor Builds <span class="red">Apps</span> &middot; Season one</div>
  <div class="anton" style="font-size:112px;margin-top:26px">Real builds.<br><span class="red">Real conversations.</span></div>
</div>
<div class="foot"><span>pastorbuildsapps.com/episodes</span><b>✦</b><span>Faith &times; AI</span></div>
""")


def pitch_card():
    return page("""
<div class="frame"></div>
<div style="position:absolute;top:78px;left:80px;right:80px">
  <div class="osw" style="display:inline-block;background:#FF4F00;color:#1a1a1a;font-size:34px;letter-spacing:6px;padding:8px 18px">Pitch an app</div>
  <div class="anton" style="font-size:150px;margin-top:30px">You pitch it.<br><span class="red">I build it.</span></div>
</div>
<div class="foot"><span>pastorbuildsapps.com/pitch</span><b>✦</b><span>Every episode</span></div>
""")


def ep_card(ep):
    t = html.escape(ep["title"])
    L = len(ep["title"])
    size = 118 if L <= 22 else 96 if L <= 30 else 84 if L <= 40 else 68
    return page(f"""
<div class="frame"></div>
<div style="position:absolute;top:70px;left:76px;right:76px;display:flex;gap:44px;align-items:flex-start">
  <div class="anton red" style="font-size:250px;line-height:.78">{ep['n']:02d}</div>
  <div style="flex:1;padding-top:6px">
    <div class="osw" style="font-size:24px;letter-spacing:5px">Episode {ep['n']} &middot; {html.escape(ep.get("series") or "Season one")}</div>
    <div class="anton" style="font-size:{size}px;margin-top:18px">{t}</div>
  </div>
</div>
<div style="position:absolute;left:76px;bottom:128px;background:#1a1a1a;color:#F5F0E6;padding:12px 20px;border-bottom:8px solid #FF4F00" class="anton"><span style="font-size:48px">{html.escape(ep['thumb'])}</span></div>
<div class="foot"><span>Pastor Builds <b>Apps</b></span><span>pastorbuildsapps.com</span></div>
""")


def icon_html(px, small=False):
    """The official PBA badge (vector, from podcast/brand/pba-mark): Alfa Slab, cream disc, pink ring, orange A.
    Big icons use the square app-icon cut; favicons use the badge with bigger letters."""
    name = "pba-badge-small.svg" if small else "pba-app-icon.svg"
    svg = open(os.path.join(os.path.dirname(__file__), "brand", name)).read()
    svg = svg.replace('width="1024" height="1024"', f'width="{px}" height="{px}"', 1)
    return f"<!doctype html><html><head><style>*{{margin:0}}body{{width:{px}px;height:{px}px;overflow:hidden}}</style></head><body>{svg}</body></html>"


def render(pw_page, markup, w, h, transparent=False):
    pw_page.set_viewport_size({"width": w, "height": h})
    pw_page.set_content(markup, wait_until="networkidle")
    pw_page.evaluate("document.fonts.ready")
    return pw_page.screenshot(type="png", omit_background=transparent)


def main():
    os.makedirs(os.path.join(ROOT, "og"), exist_ok=True)
    with sync_playwright() as p:
        exe = os.environ.get("CHROMIUM_PATH")
        b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        pg = b.new_page()
        jobs = [("og/og-default.png", default_card()), ("og/og-episodes.png", episodes_card()),
                ("og/og-pitch.png", pitch_card())]
        jobs += [(f"og/og-ep{ep['n']:02d}.png", ep_card(ep)) for ep in EPISODES]
        for rel, markup in jobs:
            png = render(pg, markup, 1200, 630)
            Image.open(io.BytesIO(png)).convert("RGB").save(os.path.join(ROOT, rel), optimize=True)
            print("wrote", rel)
        big = Image.open(io.BytesIO(render(pg, icon_html(512), 512, 512))).convert("RGB")
        big.save(os.path.join(ROOT, "icon-512.png"), optimize=True)
        big.resize((180, 180), Image.LANCZOS).save(os.path.join(ROOT, "apple-touch-icon.png"), optimize=True)
        small = Image.open(io.BytesIO(render(pg, icon_html(64, small=True), 64, 64, transparent=True))).convert("RGBA")
        small.save(os.path.join(ROOT, "favicon.png"), optimize=True)
        small.save(os.path.join(ROOT, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)])
        print("wrote icons")
        b.close()


if __name__ == "__main__":
    main()
