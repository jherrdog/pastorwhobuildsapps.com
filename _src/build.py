#!/usr/bin/env python3
"""Builds the static site for pastorbuildsapps.com.

Run from the repo root:  python3 _src/build.py
Then (optional) refresh social images:  python3 _src/og.py

Folders that start with "_" are not published by GitHub Pages, so this
script and the episode data stay private to the repo.
"""
import html
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from episodes import ACT_BLURBS, ACTS, EPISODES, KEYS, OLD_PATHS  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://pastorbuildsapps.com"
SHOW = "Pastor Builds Apps"
EMAIL = "hello@pastorwhobuildsapps.com"
YEAR = "2026"

# Paste the show's links here when they exist. Empty = "Coming soon".
YOUTUBE = "https://www.youtube.com/@PastorBuildsApps"
YOUTUBE_ID_URL = "https://www.youtube.com/channel/UCw1TowLbl7eJkq-KDmk3kcw"  # survives a handle change
HOST = "Jeremy Herr"
SPOTIFY = ""
APPLE = ""

TAGLINE = "Look at what AI can do. Look at what AI can do to us."
DESC = ("A pastor builds real apps with AI on camera, then talks about what all "
        "this tech is doing to us. Cool builds, honest faith, no hype, no doom.")

e = html.escape

PITCH_SUBJECT = "App pitch"
PITCH_BODY = ("Your pitch, in 3 sentences or less (what the app is, who it's for, the problem it solves):\n\n"
              "Your first name and town, as you'd like them said on the show (or \"keep me anonymous\"):\n")


def pitch_mailto():
    from urllib.parse import quote
    return f"mailto:{EMAIL}?subject={quote(PITCH_SUBJECT)}&body={quote(PITCH_BODY)}"


def ep_path(ep):
    return f"/episodes/{ep['n']:02d}-{ep['slug']}/"


def released(ep):
    return bool(ep.get("youtube") or ep.get("spotify") or ep.get("apple"))


# ---------- icons ----------
ICON_YT = ('<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="4" width="22" height="16" rx="4" '
           'fill="currentColor"/><path d="M10 8.5v7l6-3.5z" fill="var(--icon-bg,#FF4F00)"/></svg>')
ICON_SP = ('<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/>'
           '<path d="M6.5 9.2c3.8-1.1 7.9-.8 11 1M7.2 12.4c3.1-.8 6.3-.5 8.9.9M7.8 15.4c2.4-.6 4.8-.4 6.8.7" '
           'stroke="var(--icon-bg,#F5F0E6)" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>')
ICON_AP = ('<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/>'
           '<circle cx="12" cy="10" r="2.2" fill="var(--icon-bg,#F5F0E6)"/>'
           '<path d="M11 13.5h2l-.4 5h-1.2z" fill="var(--icon-bg,#F5F0E6)"/>'
           '<path d="M8 13.2a5 5 0 1 1 8 0M5.8 15.3a8 8 0 1 1 12.4 0" stroke="var(--icon-bg,#F5F0E6)" '
           'stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>')


def listen_buttons(yt=YOUTUBE, sp=SPOTIFY, ap=APPLE, yt_label="Watch on YouTube"):
    out = []
    for url, icon, label, cls in ((yt, ICON_YT, yt_label, "red"),
                                  (sp, ICON_SP, "Listen on Spotify", "solid"),
                                  (ap, ICON_AP, "Apple Podcasts", "solid")):
        if url:
            out.append(f'<a class="btn {cls}" href="{e(url)}" rel="noopener">{icon}{e(label)}</a>')
        else:
            out.append(f'<span class="btn soon" aria-disabled="true">{icon}<span>{e(label)}<br>'
                       f'<small>Coming soon</small></span></span>')
    return '<div class="listen">' + "".join(out) + "</div>"


# ---------- page shell ----------
NAV = [("/episodes/", "Episodes"), ("/pitch/", "Pitch an app"), ("/about/", "About"), ("/#contact", "Contact")]


def head(title, desc, path, og="/og/og-default.png", og_alt=None, jsonld=None, noindex=False, og_type="website"):
    full_title = title if title == SHOW else f"{title} | {SHOW}"
    url = SITE + path
    og_url = SITE + og
    ld = ""
    if jsonld:
        ld = '<script type="application/ld+json">' + json.dumps(jsonld, ensure_ascii=False) + "</script>\n"
    robots = '<meta name="robots" content="noindex">\n' if noindex else ""
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(full_title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="author" content="{HOST}">
{robots}<link rel="canonical" href="{url}">
<meta name="theme-color" content="#FF4F00">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="{SHOW}">
<meta property="og:title" content="{e(full_title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{og_url}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{e(og_alt or full_title)}">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(full_title)}">
<meta name="twitter:description" content="{e(desc)}">
<meta name="twitter:image" content="{og_url}">
<meta name="twitter:image:alt" content="{e(og_alt or full_title)}">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/anton.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/oswald.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
{ld}</head>
<body>
<a class="skip" href="#main">Skip to content</a>
"""


def nav(current):
    cur = ' aria-current="page"'
    links = "".join(
        f'<a href="{href}"{cur if href == current else ""}>{label}</a>'
        for href, label in NAV)
    return f"""<div class="wrap">
<nav class="top" aria-label="Main"><a class="logo" href="/" aria-label="Pastor Builds Apps, home"><img src="/pba-badge.svg" alt="" width="64" height="64"></a><div class="links">{links}<a class="btn" href="{YOUTUBE}?sub_confirmation=1" rel="noopener">Subscribe</a></div></nav>
</div>
"""


def footer():
    return f"""<div class="wrap">
<footer class="site">
  <span>&copy; {YEAR} {SHOW}</span>
  <nav aria-label="Footer"><a href="/episodes/">Episodes</a><a href="/pitch/">Pitch an app</a><a href="/about/">About</a><a href="{YOUTUBE}" rel="noopener">YouTube</a><a href="mailto:{EMAIL}">{EMAIL}</a></nav>
</footer>
</div>
</body>
</html>
"""


def contact_section():
    return f"""<section id="contact" class="contact">
  <div class="wrap" style="padding:0">
  <h2 class="anton">Say hello</h2>
  <p class="prose" style="margin:0 0 24px">Got an app idea? Pitch it and it could end up on the show. A question you want talked through on the show? A story about AI at your church, school or kitchen table? Send it. Every message gets read.</p>
  <p style="margin:0 0 30px"><a class="mail" href="mailto:{EMAIL}">{EMAIL}</a></p>
  <div class="ctas left">
    <a class="btn solid" href="/pitch/">Pitch an app</a>
    <a class="btn" href="mailto:{EMAIL}?subject=Question%20for%20the%20show">Ask a question</a>
  </div>
  </div>
</section>
"""


def pitch_band(heading="Pitch an app", lead=None, on_pitch_page=False):
    lead = lead or ("Every episode ends with Pitch an App. You send me an app you wish existed, "
                    "I read one on the show, give it an honest gut call, and try building it with AI right there. "
                    "If it works, you can grab it from that episode's page. The one rule: 3 sentences or less.")
    return f"""<section id="pitch" class="pitchband">
  <div class="pb-k osw">{"Four steps" if on_pitch_page else "Every episode"}</div>
  <h2 class="anton">{e(heading)}</h2>
  <p class="prose">{e(lead)}</p>
  <ol class="pb-steps">
    <li><b>You pitch it</b><span>One app you wish existed, in 3 sentences or less. For your church, your family, your job or just for fun.</span></li>
    <li><b>I read it on the show</b><span>First name and town, only if you say so.</span></li>
    <li><b>Gut call</b><span>Build it, tweak it or pass, and why.</span></li>
    <li><b>We try it</b><span>AI takes a swing on camera. Whatever it makes goes on the episode page.</span></li>
  </ol>
  <p class="ctas left"><a class="btn red" href="{e(pitch_mailto())}">Pitch me an app</a>{"" if on_pitch_page else '<a class="btn" href="/pitch/">How it works</a>'}</p>
</section>
"""


def listen_section():
    return f"""<section id="listen">
  <h2 class="anton">Watch &amp; listen</h2>
  <p class="prose muted" style="margin-top:-10px">Every episode lands on YouTube first, with the full build on screen. Audio versions are on the way for your commute.</p>
  {listen_buttons(yt_label="YouTube")}
</section>
"""


def ep_card(ep, show_act=False):
    tag = '<span class="tag live">Out now</span>' if released(ep) else '<span class="tag">Coming soon</span>'
    return f"""<a class="ep" href="{ep_path(ep)}">
  <div class="top"><div class="n">{ep['n']:02d}</div>{tag}</div>
  <h3>{e(ep['title'])}</h3>
  {f'<p class="series">{e(ep["series"])}</p>' if ep.get("series") else ""}<p>{e(ep['hook'])}</p>
  <span class="more">Episode details &rarr;</span>
</a>"""


def write(rel, text):
    path = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)


SERIES_LD = {
    "@type": "PodcastSeries",
    "@id": SITE + "/#show",
    "name": SHOW,
    "description": DESC,
    "url": SITE + "/",
    "image": SITE + "/cover.jpg",
    "inLanguage": "en",
    "author": {"@type": "Person", "name": HOST, "jobTitle": "Pastor"},
    "sameAs": [YOUTUBE, YOUTUBE_ID_URL] + [u for u in (SPOTIFY, APPLE) if u],
}


# ---------- home ----------
def build_home():
    # Orange bar (Jeremy's words, 2026-12-08): the question in white, the show's answer in black.
    marquee_items = [
        ("AI can write your code. Can it shape your soul?", False),
        ("Real builds. Honest questions.", True),
        ("Pastor Builds Apps", True),
    ]
    track = "".join(f'<span class="{"fix" if fix else "gap"}">{e(t)}</span><b>✦</b>' for t, fix in marquee_items) * 6
    upcoming = [ep for ep in EPISODES][:3]
    ld = {"@context": "https://schema.org", "@graph": [
        SERIES_LD,
        {"@type": "WebSite", "@id": SITE + "/#site", "url": SITE + "/", "name": SHOW, "description": DESC},
    ]}
    body = head(SHOW, DESC, "/", og_alt=f"{SHOW}: {TAGLINE}", jsonld=ld) + nav("/") + f"""<main id="main">
<div class="wrap">
<header class="hero">
  <h1 class="anton rise d2">Pastor<br>Builds<br><span>Apps</span></h1>
  <div class="bar rise d3"><div>Look at what AI can do</div><div>Look at what AI can do to us</div></div>
  <p class="lead rise d4">Yes, that’s the whole name. A working pastor builds genuinely cool stuff with AI, right on screen. Then we talk about it: what it's good for, what it's doing to us, and where faith fits in the middle of all of it. No hype, no doom, no sermon.</p>
  <div class="ctas rise d5">
    <a class="btn red" href="{YOUTUBE}?sub_confirmation=1" rel="noopener">{ICON_YT}Subscribe on YouTube</a>
    <a class="btn" href="/episodes/">See the season</a>
  </div>
</header>
</div>
<div class="marquee" aria-hidden="true"><div class="track">{track}</div></div>
<section id="show" class="dark"><div class="wrap">
  <h2 class="anton">Every episode, two halves</h2>
  <div class="halves">
    <div class="half"><h3>Look at what AI can do</h3><p>A real build with real AI tools. The prompt, the code, what worked, what broke, and how long it actually took. Stuff a church, a family or a curious person could use this week.</p></div>
    <div class="half"><h3>Look at what AI can do to us</h3><p>Then the good conversation. What is this doing to our attention, our work, our friendships and our souls? Faith comes in the way it does in real life: an honest question, a story, a line of Scripture that suddenly makes sense.</p></div>
  </div>
</div></section>
<div class="wrap">
<section id="episodes">
  <h2 class="anton">Coming up</h2>
  <div class="eps">
    {''.join(ep_card(ep) for ep in upcoming)}
  </div>
  <p class="ctas left" style="margin-top:30px"><a class="btn solid" href="/episodes/">All {len(EPISODES)} episodes of season one</a></p>
</section>
{pitch_band()}
{listen_section()}
<section id="for">
  <div class="host">
    <img src="/cover.jpg" alt="Pastor Builds Apps show cover art" width="600" height="600" loading="lazy">
    <div>
      <h2 class="anton">Who it's for</h2>
      <p>Pastors and church staff who feel like they should figure out AI and want someone to show them honestly. Developers and tinkerers who rarely hear faith and craft in the same breath. And anyone who thinks this stuff is fascinating and a little unsettling at the same time.</p>
      <p class="ctas left"><a class="btn solid" href="/about/">Meet the host</a></p>
    </div>
  </div>
</section>
{contact_section()}
</div>
</main>
""" + footer()
    write("index.html", body)


# ---------- about ----------
def build_about():
    desc = ("Meet the host of Pastor Builds Apps: a working pastor who builds real apps with AI "
            "and talks honestly about what it's doing to us.")
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "AboutPage", "url": SITE + "/about/", "name": f"About | {SHOW}", "about": {"@id": SITE + "/#show"}},
        SERIES_LD,
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "About", "item": SITE + "/about/"}]},
    ]}
    faqs = [
        ("Do I need to know how to code?", "Nope. Every build is explained in plain English, and the prompts are posted so you can copy them."),
        ("Is this a Christian show?", "Yes, and it's also a tech show. Faith is a big part of the cool stuff here, so it comes up the way it would with a friend over coffee. You don't need to share it to enjoy the builds."),
        ("Are you for AI or against it?", "Both, honestly. These tools can do amazing things. They can also quietly change us. The show looks hard at both, and leaves the hype and the doom to other people."),
        ("What's \"Steal this build\"?", "Every episode ends with something you can take home: the prompt, the file, or the finished app. Grab it from that episode's page here on the site."),
        ("Which AI tools do you use?", "Whatever does the job. You'll see different tools across the season, and the show notes say which one was used and why."),
        ("Can I pitch an app?", "Yes, that's the best part. Every episode has a Pitch an App segment. Send your idea in 3 sentences or less from the <a href=\"/pitch/\">Pitch an app</a> page."),
        ("Can I suggest an episode?", f"Please do. Email <a href=\"mailto:{EMAIL}?subject=Episode%20idea\">{EMAIL}</a> with the build you want to see or the question you want talked through."),
    ]
    faq_html = "".join(f"<div><h3>{e(q)}</h3><p>{a if '<a' in a else e(a)}</p></div>" for q, a in faqs)
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": html.unescape(
            a.replace(f'<a href="mailto:{EMAIL}?subject=Episode%20idea">', "").replace('<a href="/pitch/">', "").replace("</a>", ""))}}
        for q, a in faqs]}
    body = head("About the show", desc, "/about/", jsonld=ld) + nav("/about/") + f"""<main id="main">
<div class="wrap">
<header class="phead">
  <div class="kick">About the <b>show</b></div>
  <h1 class="anton">A pastor with <span>a keyboard</span></h1>
  <p class="lead">Part tech show, part honest conversation. Every week something real gets built with AI, and then we talk about what it means.</p>
</header>

<section>
  <div class="host">
    <img src="/cover.jpg" alt="Pastor Builds Apps show cover art" width="600" height="600" loading="lazy">
    <div class="prose">
      <h2 class="anton">Hi, I'm Jeremy</h2>
      <p>I'm a pastor. I spend my weeks with people: weddings, hospital rooms, Sunday mornings and a lot of coffee. I also build apps, and lately AI has made that a whole lot more fun.</p>
      <p>Somewhere along the way I noticed two things at once. These tools are genuinely amazing, and they're quietly changing how we work, rest, remember and relate to each other. Most of the conversations I heard picked one side. I wanted a show that held both.</p>
      <p>So that's this. I build something cool on camera, mistakes included, and then we talk about it like friends would. Faith is a big part of that conversation, because it's a big part of how I make sense of everything else.</p>
    </div>
  </div>
</section>

<section>
  <h2 class="anton">How an episode works</h2>
  <div class="halves">
    <div class="half"><h3>1. Look at what AI can do</h3><p>A real build, start to finish. An episode edited by AI, a studio planned by AI, a fantasy football simulator, a screen recorder. You see the prompts, the bugs and the clock.</p></div>
    <div class="half"><h3>2. Look at what AI can do to us</h3><p>Then the fun part: the conversation. What did that just save us, and what did it cost? An honest question or two, a story, and a line of Scripture when it actually helps.</p></div>
  </div>
  <div class="box" style="margin-top:20px">
    <h3 class="osw">3. Steal this build</h3>
    <p style="margin:0">Every episode ends with something to take home: the prompt, the file or the finished app, posted on that episode's page.</p>
  </div>
  <div class="box" style="margin-top:20px">
    <h3 class="osw">4. Pitch an app</h3>
    <p style="margin:0">Then it's your turn. I read one listener's app pitch, give it a gut call and let AI take a swing at it on camera. <a href="/pitch/">Pitch yours</a> in 3 sentences or less.</p>
  </div>
</section>

<section>
  <h2 class="anton">Good questions</h2>
  <div class="faq">{faq_html}</div>
</section>
{listen_section()}
{contact_section()}
</div>
<script type="application/ld+json">{json.dumps(faq_ld, ensure_ascii=False)}</script>
</main>
""" + footer()
    write("about/index.html", body)


# ---------- episodes index ----------
def build_episodes():
    desc = ("Season one of Pastor Builds Apps: an episode AI edited, a studio AI planned, the apps I use every day, "
            "and a three-part series on getting paid $7,500 to build an app.")
    blocks = []
    for act in sorted(ACTS):
        eps = [ep for ep in EPISODES if ep["act"] == act]
        blocks.append(f"""<div class="act-h"><h2 class="anton">{e(ACTS[act])}</h2><p>{e(ACT_BLURBS[act])}</p></div>
<div class="eps">{''.join(ep_card(ep) for ep in eps)}</div>""")
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "url": SITE + "/episodes/", "name": f"Episodes | {SHOW}",
         "isPartOf": {"@id": SITE + "/#show"},
         "mainEntity": {"@type": "ItemList", "itemListElement": [
             {"@type": "ListItem", "position": ep["n"], "url": SITE + ep_path(ep), "name": ep["title"]}
             for ep in EPISODES]}},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Episodes", "item": SITE + "/episodes/"}]},
    ]}
    body = head("Episodes", desc, "/episodes/", og="/og/og-episodes.png",
                og_alt="Season one: real builds, real conversations", jsonld=ld) + nav("/episodes/") + f"""<main id="main">
<div class="wrap">
<header class="phead">
  <div class="kick">Season <b>one</b></div>
  <h1 class="anton">Real builds. <span>Real conversations.</span></h1>
  <p class="lead">Every episode comes from something I actually built or did: the show itself, the apps I use every day, a 15-year-old friend who builds too, and the first time someone paid me to build an app. Something cool you can copy, then a real conversation about what it's doing to us.</p>
</header>
<section>
{''.join(blocks)}
</section>
{listen_section()}
</div>
</main>
""" + footer()
    write("episodes/index.html", body)


# ---------- one episode ----------
def pitch_box(ep):
    """This episode's Pitch an App. Fill "pitch" in episodes.py once it's recorded:
    {"app": "...", "from": "First name, town (only as they OK'd it)", "verdict": "Build it", "url": "..."}"""
    p = ep.get("pitch") or {}
    if p.get("app"):
        who = f' Pitched by {e(p["from"])}.' if p.get("from") else ""
        verdict = f' Gut call: <b>{e(p["verdict"])}</b>.' if p.get("verdict") else ""
        body = f'<p style="margin:0">This episode&rsquo;s pitch: <b>{e(p["app"])}</b>.{who}{verdict}</p>'
        if p.get("url"):
            body += f'<p class="ctas left" style="margin-top:16px"><a class="btn red" href="{e(p["url"])}">Try it</a></p>'
    else:
        body = ('<p style="margin:0">Every episode ends with a listener&rsquo;s app idea: read on the show, '
                'a gut call, and AI takes a swing at it on camera. This one could be yours. Pitch it in 3 sentences or less.</p>')
    return f"""<div class="box pitchbox" style="margin-top:20px">
  <h3 class="osw">Pitch an app</h3>
  {body}
  <p class="ctas left" style="margin-top:16px"><a class="btn" href="{e(pitch_mailto())}">Pitch me an app</a><a class="btn" href="/pitch/">How it works</a></p>
</div>"""



def build_episode(i, ep):
    path = ep_path(ep)
    n2 = f"{ep['n']:02d}"
    desc = f"Episode {ep['n']}: {ep['notes']}"
    if len(desc) > 300:
        desc = desc[:297].rsplit(" ", 1)[0] + "..."
    is_out = released(ep)
    series = f'<span>&middot;</span><span>{e(ep["series"])}</span>' if ep.get("series") else ""
    status = '<span class="tag live">Out now</span>' if is_out else '<span class="tag">Coming soon</span>'
    date = ep.get("date")
    yt = ep.get("youtube", "")
    if yt and ("watch?v=" in yt or "youtu.be/" in yt):
        vid = yt.split("watch?v=")[-1].split("youtu.be/")[-1].split("&")[0].split("?")[0]
        player = (f'<div class="player has-video"><iframe src="https://www.youtube-nocookie.com/embed/{e(vid)}" '
                  f'title="{e(ep["title"])}" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" '
                  f'allowfullscreen loading="lazy"></iframe></div>')
    else:
        player = (f'<div class="player" role="img" aria-label="Episode {ep["n"]} coming soon">'
                  f'<div class="big">{e(ep["thumb"])}</div><p>Episode {n2} &middot; Coming soon to YouTube</p></div>')
    prev_ep = EPISODES[i - 1] if i > 0 else None
    next_ep = EPISODES[i + 1] if i + 1 < len(EPISODES) else None
    pn = '<nav class="pn" aria-label="More episodes">'
    if prev_ep:
        pn += (f'<a class="prev" href="{ep_path(prev_ep)}"><small>&larr; Episode {prev_ep["n"]}</small>'
               f'<span>{e(prev_ep["title"])}</span></a>')
    if next_ep:
        pn += (f'<a class="next" href="{ep_path(next_ep)}"><small>Episode {next_ep["n"]} &rarr;</small>'
               f'<span>{e(next_ep["title"])}</span></a>')
    pn += "</nav>"
    steal_link = ep.get("steal_url")
    steal_cta = (f'<p class="ctas left" style="margin-top:16px"><a class="btn red" href="{e(steal_link)}">Get it</a></p>'
                 if steal_link else
                 '<p class="muted" style="margin:12px 0 0;font-size:15px">Posted here the day the episode goes live.</p>')
    content_note = (f'<p class="notice"><strong>Content note:</strong> {e(ep["content_note"])}</p>'
                    if ep.get("content_note") else "")
    ep_ld = {
        "@type": "PodcastEpisode" if is_out else "WebPage",
        "url": SITE + path,
        "name": f"Episode {ep['n']}: {ep['title']}",
        "description": ep["notes"],
        "image": SITE + f"/og/og-ep{n2}.png",
    }
    if is_out:
        ep_ld.update({"episodeNumber": ep["n"], "partOfSeries": {"@id": SITE + "/#show"},
                      "partOfSeason": {"@type": "PodcastSeason", "seasonNumber": 1}})
        if date:
            ep_ld["datePublished"] = date
    else:
        ep_ld["isPartOf"] = {"@id": SITE + "/#show"}
    ld = {"@context": "https://schema.org", "@graph": [
        ep_ld,
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Episodes", "item": SITE + "/episodes/"},
            {"@type": "ListItem", "position": 3, "name": ep["title"], "item": SITE + path}]},
    ]}
    body = head(f"Ep. {ep['n']}: {ep['title']}", desc, path, og=f"/og/og-ep{n2}.png",
                og_alt=f"Episode {ep['n']}: {ep['title']}", jsonld=ld, og_type="article") + nav("/episodes/") + f"""<main id="main">
<div class="wrap">
<header class="ephead">
  <div class="epnum" aria-hidden="true">{n2}</div>
  <div>
    <div class="meta"><a href="/episodes/">Season one</a><span>&middot;</span><span>Episode {ep['n']}</span>{series}{status}</div>
    <h1 class="anton">{e(ep['title'])}</h1>
    <div class="meta" style="margin-top:12px;color:var(--muted)">{e(ACTS[ep['act']])}</div>
  </div>
</header>
<p class="hook">{e(ep['hook'])}</p>
{content_note}
{player}
<div class="halves">
  <div class="half"><h3>Look at what AI can do</h3><p>{e(ep['build'])}</p></div>
  <div class="half"><h3>Look at what AI can do to us</h3><p>{e(ep['faith'])}</p><p class="ref">{e(ep['ref'])}</p></div>
</div>
<div class="grid2" style="margin-top:20px">
  <div class="box"><h3 class="osw">Show notes</h3><p style="margin:0">{e(ep['notes'])}</p></div>
  <div class="box"><h3 class="osw">Steal this build</h3><p style="margin:0">{e(ep['steal'])}</p>{steal_cta}</div>
</div>
{pitch_box(ep)}
<section style="margin-top:60px">
  <h2 class="anton">{"Watch &amp; listen" if is_out else "Don't miss it"}</h2>
  {"" if is_out else '<p class="prose muted" style="margin-top:-10px">Subscribe on YouTube and you&rsquo;ll get it the day it drops.</p>'}
  {listen_buttons(yt=yt or YOUTUBE, sp=ep.get("spotify") or SPOTIFY, ap=ep.get("apple") or APPLE,
                  yt_label="Watch on YouTube" if yt else "Subscribe on YouTube")}
</section>
<section>
{pn}
</section>
{contact_section()}
</div>
</main>
""" + footer()
    write(path.strip("/") + "/index.html", body)


def build_pitch():
    desc = ("Pitch an App: every episode of Pastor Builds Apps ends with a listener's app idea. "
            "Send yours, hear it on the show, and watch AI take a swing at building it.")
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "url": SITE + "/pitch/", "name": f"Pitch an app | {SHOW}",
         "isPartOf": {"@id": SITE + "/#show"}, "description": desc},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Pitch an app", "item": SITE + "/pitch/"}]},
    ]}
    good = [
        ("Small and real", "A problem you actually have. \"A sign-up sheet for our potluck that doesn't need an account\" beats \"an app that fixes the church.\""),
        ("For someone", "Your church, your small group, your classroom, your kids, your team, you. Say who'd use it."),
        ("3 sentences or less", "That's the rule. What it is, who it's for, the problem it solves. If it takes more than three sentences, it's probably two apps."),
        ("Weird is welcome", "Silly, specific and oddly niche pitches make the best segments."),
    ]
    good_html = "".join(f"<div><h3>{e(t)}</h3><p>{e(d)}</p></div>" for t, d in good)
    body = head("Pitch an app", desc, "/pitch/", og="/og/og-pitch.png",
                og_alt="Pitch an App: you pitch it, I build it", jsonld=ld) + nav("/pitch/") + f"""<main id="main">
<div class="wrap">
<header class="phead">
  <div class="kick">Every <b>episode</b></div>
  <h1 class="anton">You pitch it.<br><span>I build it.</span></h1>
  <p class="lead">Got an app you wish existed? Every episode ends with Pitch an App: I read one listener&rsquo;s idea on the show, give it an honest gut call, and let AI take a swing at building it right there. The one rule: <b>3 sentences or less</b>.</p>
  <p class="ctas left" style="margin-top:30px"><a class="btn red" href="{e(pitch_mailto())}">Pitch me an app</a></p>
  <p class="muted" style="margin:14px 0 0;font-size:15px">Opens an email to {EMAIL} with a short template. Or write it however you like, in 3 sentences or less.</p>
</header>
</div>
<div class="wrap">
{pitch_band("How it works", "A few minutes of the show, and sometimes a brand new app by the end of it.", on_pitch_page=True)}
<section>
  <h2 class="anton">What makes a great pitch</h2>
  <div class="faq">{good_html}</div>
</section>
<section>
  <h2 class="anton">The fine print</h2>
  <div class="faq">
    <div><h3>Your name</h3><p>I only say your first name and town on air if you tell me to. Otherwise you&rsquo;re &ldquo;a listener.&rdquo;</p></div>
    <div><h3>Keep it public</h3><p>Leave out anything private about other people, your church or your work. Assume the pitch gets read out loud.</p></div>
    <div><h3>Not every pitch</h3><p>I read every one, but only one makes each episode. Good ones that don&rsquo;t fit yet stay on the list.</p></div>
    <div><h3>What gets built</h3><p>Whatever AI makes on the show is shared on that episode&rsquo;s page so anyone can use it, you included.</p></div>
  </div>
</section>
{contact_section()}
</div>
</main>
""" + footer()
    write("pitch/index.html", body)


def build_404():
    body = head("Page not found", DESC, "/404.html", noindex=True) + nav("") + f"""<main id="main">
<div class="wrap">
<header class="phead" style="padding-bottom:90px">
  <div class="kick">Error <b>404</b></div>
  <h1 class="anton">This build <span>broke</span></h1>
  <p class="lead">Happens to the best of us. The page you wanted isn't here, but these are.</p>
  <p class="ctas left" style="margin-top:30px"><a class="btn red" href="/">Home</a><a class="btn" href="/episodes/">Episodes</a><a class="btn" href="/about/">About</a></p>
</header>
</div>
</main>
""" + footer()
    write("404.html", body)


def build_redirects():
    """Old episode addresses forward to their new home, so links shared earlier keep working."""
    live = {ep_path(ep) for ep in EPISODES}
    for old, target in OLD_PATHS.items():
        if old in live:
            continue
        to = ep_path(KEYS[target]) if target in KEYS else target
        write(old.strip("/") + "/index.html", f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Moved | {SHOW}</title>
<meta name="robots" content="noindex"><link rel="canonical" href="{SITE}{to}">
<meta http-equiv="refresh" content="0; url={to}"></head>
<body><p>This episode moved. <a href="{to}">Go to the new page</a>.</p></body></html>
""")


def build_meta_files():
    urls = ["/", "/episodes/", "/pitch/", "/about/"] + [ep_path(ep) for ep in EPISODES]
    sm = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u in urls:
        sm.append(f"  <url><loc>{SITE}{u}</loc></url>")
    sm.append("</urlset>")
    write("sitemap.xml", "\n".join(sm) + "\n")
    write("robots.txt", f"User-agent: *\nAllow: /\nDisallow: /hq/\n\nSitemap: {SITE}/sitemap.xml\n")
    manifest = {
        "name": SHOW, "short_name": "Pastor Builds Apps", "start_url": "/", "display": "standalone",
        "background_color": "#F5F0E6", "theme_color": "#FF4F00",
        "icons": [{"src": "/apple-touch-icon.png", "sizes": "180x180", "type": "image/png"},
                  {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png"}],
    }
    write("site.webmanifest", json.dumps(manifest, indent=2) + "\n")


if __name__ == "__main__":
    build_home()
    build_about()
    build_episodes()
    for i, ep in enumerate(EPISODES):
        build_episode(i, ep)
    build_pitch()
    build_404()
    build_meta_files()
    build_redirects()
    print("Built", 5 + len(EPISODES), "pages")
