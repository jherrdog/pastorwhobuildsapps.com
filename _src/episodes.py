# Season one episode data. Edit here, then run: python3 _src/build.py
#
# To release an episode: set "youtube" to the video URL (and "spotify" /
# "apple" when those links exist) and set "date" to "YYYY-MM-DD".
# Leave them empty and the page shows "Coming soon".
#
# Order and titles follow the rollout in the PBA app (Dec 9 2026).
# Rules for this file: never name the 15-year-old guest (Ep 5) until his parent
# says yes, never name the client in the $7,500 series (Ep 12-14), and never
# invent stories. Public copy only: no [bracket] prompts here.

ACTS = {
    1: "How this show gets made",
    2: "The apps I build, and who I build them with",
    3: "When it turns into real work",
}

ACT_BLURBS = {
    1: "Proof first. An episode AI edited, the studio AI planned, and what all of it costs.",
    2: "Real apps from my real life, a 15-year-old who builds too, and what it's all doing to us.",
    3: "Two companies in two days, then a three-part series about the first time someone paid me to build an app.",
}

# Old episode addresses from the first version of the site. Each one now
# forwards to the closest current episode (or the episode list), so no
# shared link breaks.
OLD_PATHS = {
    "/episodes/01-i-launched-a-podcast-in-90-minutes/": "/episodes/",
    "/episodes/02-i-built-my-own-commonplace-book/": "cardeck",
    "/episodes/03-everything-ai-got-wrong-launching-my-show/": "/episodes/",
    "/episodes/04-ai-made-me-a-dozen-logos/": "/episodes/",
    "/episodes/05-the-line-where-ai-hands-me-the-keys/": "/episodes/",
    "/episodes/06-improperly-configured/": "/episodes/",
    "/episodes/07-a-real-website-for-11-dollars-a-year/": "twenty",
    "/episodes/08-ai-wrote-my-next-ten-episodes/": "/episodes/",
    "/episodes/09-why-my-notes-live-in-files-nobody-can-switch-off/": "cardeck",
    "/episodes/10-i-kept-getting-lost-in-my-ai-tools/": "/episodes/",
}

EPISODES = [
    {
        "n": 1, "act": 1, "key": "ai-edit", "slug": "ai-edited-this-episode",
        "title": "AI Edited This Episode",
        "thumb": "WHO CUT THIS?",
        "hook": "It opens like a big-budget show: tight soundbites, bold captions, the music building. Nobody watching knows yet who cut it.",
        "build": "A real episode shot on two iPhones, with the raw footage handed straight to AI. It does the whole edit: the cold open built from the best lines, the cuts between both cameras, captions, graphics in the show's style, and the screen recordings dropped in. Then a look behind it: the raw footage, the transcript, the timeline, and the notes that went into the final cut.",
        "faith": "Near the end, the reveal: everything you just watched, AI did it. So if a pastor with a phone can put this out, what's still mine? What did I hand over, and what did I get back for it?",
        "ref": "The question: what's still mine?",
        "notes": "The first episode proves the point instead of promising it. A full episode edited by AI, a reveal near the end, and an honest look at what that means for the rest of us.",
        "steal": "The recording setup: two iPhones, one clap to sync, and the steps that turn raw footage into an edit.",
    },
    {
        "n": 2, "act": 1, "key": "studio", "slug": "ai-built-me-a-professional-studio",
        "title": "AI Built Me a Professional Studio (Here It Is)",
        "thumb": "ONE TAP",
        "hook": "The finished studio, dark. One tap and it all comes up: the neon, the orange glow, the key light. Then a hard cut to the empty basement it started as. Same spot, same camera.",
        "build": "The plan started in an upstairs bedroom and ended up in the basement for good. AI worked through what a basement throws at you, a low ceiling, a furnace that can't be turned off and concrete that echoes, kept the gear I already owned, mocked up exactly what the camera would see before anything was bought, and wrote a step-by-step build guide with a map for every step.",
        "faith": "The camera sees a polished set. Three feet behind it there's a furnace and bare concrete. \"People look at the outward appearance, but the Lord looks at the heart.\" Is a nice set dishonest, or just doing the work well? And what's the part of your life that stays just off camera?",
        "ref": "Touchstone: 1 Samuel 16:7",
        "notes": "Where the set came from. A basement turned into a real studio, planned by AI from the room map to the last cable, with a before and after you can see.",
        "steal": "The studio build guide and room map, so you can plan a room of your own.",
    },
    {
        "n": 3, "act": 1, "key": "twenty", "slug": "everything-changes-with-20-dollars-a-month",
        "title": "Everything Changes With $20 a Month",
        "thumb": "$20 A MONTH",
        "hook": "Add it up on screen: what would a developer, a designer and a web agency have charged for everything I've built, against what I actually paid? Then build one more thing live on that same plan.",
        "build": "A running tally of real builds: a commonplace-book app, a youth ministry system, this whole show with its brand, domain, email and a website that costs about $11 a year, a Mac screen recorder, an episode edited by AI and a studio planned by AI. The AI is $20 a month. The studio gear gets its own honest line.",
        "faith": "For $20 a month, one pastor can do what used to take a staff and a budget. So what does a small church do with that? And what's worth paying for that no subscription can buy?",
        "ref": "The question: what can't a subscription buy?",
        "notes": "What all of this actually costs, and what it would have cost to hire out. The episode for every pastor, volunteer and small church wondering what's possible on their budget.",
        "steal": "A cost-versus-value worksheet for adding up what AI is really saving you.",
    },
    {
        "n": 4, "act": 2, "key": "fantasy", "slug": "i-built-a-fantasy-football-simulator",
        "title": "I Built a Fantasy Football Simulator",
        "thumb": "PLAY IT TUESDAY",
        "hook": "\"You ever want to simulate your fantasy league? You itching to play Monday, Tuesday, Wednesday, Thursday, Friday?\" Hit simulate and let the week play out.",
        "build": "A fantasy football simulator I built because I wanted one. The app running on screen, how it came together, and what happened the first time it ran.",
        "faith": "What is that midweek itch, and what is it really for? The fun, the group chat, the competition, or filling the quiet days?",
        "ref": "The question: what's the itch for?",
        "notes": "Pure fun. An app built just because I wanted it, and proof of what the $20 a month really buys.",
        "steal": "How to start your own just-for-fun app with AI, from the first prompt.",
    },
    {
        "n": 5, "act": 2, "key": "fifteen", "slug": "im-a-pastor-hes-15-we-build-apps",
        "title": "I'm a Pastor. He's 15. We Build Apps.",
        "thumb": "PASTOR + 15",
        "hook": "\"I'm a pastor.\" \"I'm 15.\" \"We build apps.\" Then each of us puts one app we made on screen.",
        "build": "The first guest on the show: a 15-year-old friend who builds apps too. Two builders instead of one, our apps side by side, the story behind the youth group apps and site, and one listener pitch we both take a swing at.",
        "faith": "\"Don't let anyone look down on you because you are young.\" AI hands a 15-year-old the same tools it hands a pastor. What does each of us see in them that the other doesn't? And what does a kid growing up building with AI need from the adults around him?",
        "ref": "Touchstone: 1 Timothy 4:12",
        "notes": "The first guest episode. A pastor and a 15-year-old who both build apps with AI, comparing notes and building one thing together.",
        "steal": "The pitch we both built, side by side, so you can compare and try your own.",
    },
    {
        "n": 6, "act": 2, "key": "takeone", "slug": "i-built-my-own-screen-recorder",
        "title": "I Built My Own Screen Recorder to Record This Show",
        "thumb": "TAKE ONE",
        "hook": "The show is recorded on an app the host built himself. Watch the recorder record its own episode.",
        "build": "Take One, a Mac recorder that captures screen, camera, mic and Mac sound as separate tracks that start and stop together. A 3-2-1 countdown, hotkey markers from any app for the good bits and the cuts, and one click to send a finished timeline to the editor.",
        "faith": "A builder starts making his own tools. Is that craftsmanship, or one more way to put off the real work? Make sure the tool serves the work, not the other way around.",
        "ref": "The question: does the tool serve the work?",
        "notes": "Pull back the curtain on how the show gets recorded, and meet the tool that captured everything you've seen so far.",
        "steal": "The marker workflow: drop a hotkey mid-take and find the moment instantly in your editor.",
    },
    {
        "n": 7, "act": 2, "key": "cardeck", "slug": "i-built-my-own-commonplace-book",
        "title": "I Built My Own Commonplace Book (Cardeck)",
        "thumb": "ONE IDEA PER CARD",
        "hook": "A tour of the real app, then a tiny index-card app built from scratch on camera so you can make your own.",
        "build": "Cardeck, a commonplace book in the notecard style: every idea on its own index card, filed by theme. It runs in the browser with no server, costs nothing, and keeps the cards as plain files I own.",
        "faith": "What are you collecting, and is any of it changing you? \"Write them on the tablet of your heart.\" Cards on a screen or cards on the heart: what's the difference?",
        "ref": "Touchstone: Proverbs 3:3",
        "notes": "Proof I was building before this show existed. A look at Cardeck and a from-scratch mini version anyone can copy, plus the question of who can switch off your stuff.",
        "steal": "The mini index-card app from the episode, ready to copy and make your own.",
    },
    {
        "n": 8, "act": 2, "key": "ten", "slug": "power-to-the-people",
        "title": "Power to the People (Oh, Now I'm 10 People in One)",
        "thumb": "10 PEOPLE IN ONE",
        "hook": "A roll call. Video editor. Youth ministry admin. Marketer. Coder. CEO. One role at a time, each with a real thing I made in that role on screen.",
        "build": "Things that used to need a staff, a budget or a degree now fit in one person's hands: an episode cut by AI, a youth ministry system, a brand and website, apps, and a show to run. Plus one listener pitch that becomes role number eleven.",
        "faith": "Being ten people can also mean being stretched ten ways. The church is one body with many parts. If one person can play every part, what happens to everyone else's? Which roles are yours to keep, and which should you hand to someone who'd love to do them?",
        "ref": "Touchstone: 1 Corinthians 12",
        "notes": "The biggest \"look what it can do\" moment of the season, and the honest question underneath it: just because you can be ten people, should you?",
        "steal": "A simple list for sorting which jobs to hand to AI and which to keep (or hand to a person).",
    },
    {
        "n": 9, "act": 2, "key": "notes", "slug": "ai-did-the-busywork-so-we-could-write-by-hand",
        "title": "AI Did the Busywork So We Could Write the Notes by Hand",
        "thumb": "WRITTEN BY HAND",
        "hook": "A youth ministry system built with AI, and at the end of it, a pile of real cards and pens. The tech gets out of the way so the personal part can happen.",
        "build": "AI did all the background work, including building an entire youth ministry management system, so that by the time we sat down everything was ready and we could handwrite notes to the kids. AI didn't write a word of them.",
        "faith": "We keep asking what AI will take from us. Here it gave something back: time and attention for the part only people can do. What busywork in your life is crowding out the personal part?",
        "ref": "The question: what is AI giving back?",
        "notes": "The good side of \"what it does to us\": AI took the busywork so people could do the personal part.",
        "steal": "How to set up the prep so the personal part is all that's left.",
    },
    {
        "n": 10, "act": 2, "key": "office", "slug": "pastors-we-have-freedom-from-the-office",
        "title": "Pastors, We Have Freedom From the Office. Take It.",
        "thumb": "TAKE IT",
        "hook": "A pastor's office in a backpack: the tasks that used to chain you to a desk, run from a laptop or a phone somewhere that isn't the church office.",
        "build": "Bulletins, scheduling, follow-ups and sermon files, each one run away from the desk, ending with the laptop closing at a table full of people.",
        "faith": "Freedom from the office can turn into never being off. If the office is everywhere, when are you home? Jesus spent his ministry out among people, and still withdrew to pray. Freedom should mean more time with people and more real rest, not more work in more places.",
        "ref": "Touchstone: Luke 5:16",
        "notes": "Straight to pastors: the tools make it possible to leave the desk. Here's how, and the boundary that keeps it from taking over everything.",
        "steal": "The office-in-a-backpack setup, task by task.",
    },
    {
        "n": 11, "act": 3, "key": "two-companies", "slug": "i-started-2-companies-in-2-days",
        "title": "I Started 2 Companies in 2 Days, and I'm a Pastor",
        "thumb": "DAY 1 / DAY 2",
        "hook": "\"I started 2 companies in 2 days, and I am a pastor.\" Then a Day 1 / Day 2 split, and what actually happened on each.",
        "build": "Two companies, started two days apart. The real steps for each one, what AI did, and what still took a person.",
        "faith": "When starting a company takes two days instead of two years, the hard part moves: not can I, but should I, and what am I saying no to? How does a pastor keep his first calling first when he can start almost anything?",
        "ref": "The question: should I?",
        "notes": "How far all this goes, from apps to actual companies, and how a pastor keeps his first calling first.",
        "steal": "The day-one checklist for turning an idea into something real.",
    },
    {
        "n": 12, "act": 3, "key": "paid-1", "series": "Part 1 of 3", "slug": "i-think-i-just-sold-an-app-for-7500",
        "title": "I think I just sold an app for $7500...",
        "thumb": "$7,500",
        "hook": "A text comes back: option B. \"And so it begins.\" Then the numbers, one at a time.",
        "build": "The deal, step by step. A friend from church with a contractor business wanted some tools built. It was loose at first: was I showing him the tools so he could build it himself, or becoming his buildout guy? I asked AI what questions to ask and what someone like me should charge, got a full spec sheet, and offered two options: I teach him, or I build it for $7,500. He picked the second.",
        "faith": "Is it OK for a pastor to charge a friend from church? \"The worker deserves his wages.\" And saying yes is a promise: \"Let your yes be yes.\" What did I just say yes to, and what will it ask of me?",
        "ref": "Touchstone: Luke 10:7, Matthew 5:37",
        "notes": "Part 1 of a three-part series: the first time someone paid me to build an app. The conversation, the spec sheet, the price and the yes.",
        "steal": "The two questions to ask AI before you quote a job, and the two-option offer.",
    },
    {
        "n": 13, "act": 3, "key": "paid-2", "series": "Part 2 of 3", "slug": "i-am-making-7500-for-an-app",
        "title": "I am making $7500 for an app",
        "thumb": "THE BUILD",
        "hook": "The spec sheet's estimated hours on screen as a counter, running against the real hours as the system comes together.",
        "build": "The build itself, from the first meeting to the first piece that works: what the system does, what broke, what took longer, and the real hours against the estimate.",
        "faith": "Now it's work with a deadline and a friend waiting on it. Does it still feel like fun when someone's paying? And when something breaks, it's yours to fix. What does it look like to serve someone well through the boring middle?",
        "ref": "The question: serving well in the middle",
        "notes": "Part 2 of 3: the honest middle of a paid build, recorded while it happens.",
        "steal": "How I track a paid build so the hours stay honest.",
    },
    {
        "n": 14, "act": 3, "key": "paid-3", "series": "Part 3 of 3", "slug": "i-got-7500-for-building-an-app",
        "title": "I got $7500 for building an app",
        "thumb": "THE PAYOFF",
        "hook": "\"I am a pastor and I got paid $7500 to build a contractor system for my friend.\" Then what it's really saving him.",
        "build": "The payoff, once the job is done: the system handed over and running on real jobs, and the client in his own words on what it's made possible.",
        "faith": "Paul made tents while he preached. When the thing you build for fun becomes something people pay for, is that tentmaking, a side business, or a calling of its own? And what changes when the client is a friend?",
        "ref": "Touchstone: Acts 18:3",
        "notes": "Part 3 of 3: the job is done, the app is running, and the client says what it's worth.",
        "steal": "What I'd do differently on the next paid build.",
    },
]

KEYS = {ep["key"]: ep for ep in EPISODES}
