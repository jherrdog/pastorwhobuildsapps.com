# Season one episode data. Edit here, then run: python3 _src/build.py
#
# To release an episode: set "youtube" to the video URL (and "spotify" /
# "apple" when those links exist) and set "date" to "YYYY-MM-DD".
# Leave them empty and the page shows "Coming soon".
#
# Episodes come from real builds (concepts doc, Dec 3 2026). Order follows the
# recommended run: the launch night, then Cardeck, then the honest scoreboard.

ACTS = {
    1: "From the night I launched the show",
    2: "From the apps I'm building",
}

ACT_BLURBS = {
    1: "One evening, one idea, and a whole show live before morning. Every win and every miss, on screen.",
    2: "Real apps I use, and what building them is teaching me.",
}

EPISODES = [
    {
        "n": 1, "act": 1, "slug": "i-launched-a-podcast-in-90-minutes",
        "title": "I Launched a Podcast in 90 Minutes",
        "thumb": "90 MINUTES",
        "hook": "A whole show, built in one evening with AI: a YouTube channel, a brand, a domain, a working email and a website. Live after midnight.",
        "build": "The real chat, scrolling by with timestamps. The logo rounds, the domain, the email, and the moment the website first loads. Everything it took to go from \"I think I've got something here\" to a live show in about 90 minutes.",
        "faith": "The verse I first put on the website was Psalm 127:1, \"Unless the Lord builds the house.\" The very next verse says it's vain to stay up late, because God gives sleep to those he loves. I put verse 1 on the site at midnight and broke verse 2 doing it. So is this kind of speed a gift, or is it doing something to me?",
        "ref": "Touchstone: Psalm 127:1-2",
        "notes": "The origin story. How this show went from an idea to a live channel, brand and website in a single evening with AI, and the verse that caught me staying up way too late to finish it.",
        "steal": "The full launch checklist: every step from idea to live channel and website, in order.",
    },
    {
        "n": 2, "act": 2, "slug": "i-built-my-own-commonplace-book",
        "title": "I Built My Own Commonplace Book",
        "thumb": "ONE IDEA PER CARD",
        "hook": "Cardeck is an app I built for keeping ideas the old-fashioned way: every idea on its own index card, filed by theme. It runs in the browser, needs no server, and costs nothing.",
        "build": "A tour of Cardeck, the commonplace-book app I actually use, then a tiny index-card app built from scratch on camera so you can make your own.",
        "faith": "What are you collecting, and is any of it changing you? Proverbs talks about writing things \"on the tablet of your heart.\" Cards on a screen or cards on the heart: what's the difference?",
        "ref": "Touchstone: Proverbs 3:3",
        "notes": "Proof I was building before this show existed. A look at Cardeck, a notecard-style commonplace book, and a from-scratch mini version anyone can copy.",
        "steal": "The mini index-card app from the episode, ready to copy and make your own.",
    },
    {
        "n": 3, "act": 1, "slug": "everything-ai-got-wrong-launching-my-show",
        "title": "Everything AI Got Wrong Launching My Show",
        "thumb": "THE SCOREBOARD",
        "hook": "Three rounds of logos I hated. A registrar I couldn't buy from. A browser that wouldn't open. A confident answer that turned out wrong. And it still got me live in one night.",
        "build": "An honest scoreboard of the launch, misses and wins, with a quick clip of every place the AI got it wrong and what fixed it.",
        "faith": "I gave a machine a lot of grace that night and kept going. Do I give people that much room to miss? It also owned its mistakes out loud. What would it look like to own mine that plainly?",
        "ref": "Touchstone: Colossians 3:13",
        "notes": "No hype here. A running tally of everything AI fumbled while launching this show, what it nailed anyway, and what that says about patience with tools and with people.",
        "steal": "My \"before you trust it\" checklist for catching AI mistakes early.",
    },
    {
        "n": 4, "act": 1, "slug": "ai-made-me-a-dozen-logos",
        "title": "AI Made Me a Dozen Logos. I Hated Every One.",
        "thumb": "VOTE FIRST",
        "hook": "A block cross. A hammer cross. A collar made of code. Round after round of logo ideas, and none of them were close.",
        "build": "Every rejected logo on screen. You vote before the reveal. Then the moment I said \"just build it like you normally do,\" the AI stopped asking and picked the poster style this show uses now.",
        "faith": "AI can make endless options, but choosing is still yours. Sometimes you want a tool that asks, and sometimes you want one that just decides. Which one do you want from the people in your life?",
        "ref": "Touchstone: Joshua 24:15",
        "notes": "The logo rounds, warts and all, plus a viewer vote. Why more options didn't help, and what finally did.",
        "steal": "The prompt that finally got a logo I liked.",
    },
    {
        "n": 5, "act": 1, "slug": "the-line-where-ai-hands-me-the-keys",
        "title": "The Line Where AI Hands Me the Keys",
        "thumb": "ONLY YOUR HANDS",
        "hook": "AI compared prices, filled the cart and set everything up. Then it stopped. Paying, uploading my own files, saying yes: that part was mine.",
        "build": "The price comparison, the checkout, the upload button. A walk through every spot where the AI could prepare the work but had to hand it back to me to finish.",
        "faith": "What should never be automated? Money, signatures, consent, saying yes. \"Let your yes be yes\" is about the things that need your own yes.",
        "ref": "Touchstone: Matthew 5:37",
        "notes": "Where AI's help stops and your hands take over, and why that line is a good thing.",
        "steal": "A simple list of what I let AI do on my behalf and what I always do myself.",
    },
    {
        "n": 6, "act": 1, "slug": "improperly-configured",
        "title": "\"Improperly Configured\": How AI Fixed My Website",
        "thumb": "ONE GREEN BUTTON",
        "hook": "GitHub said my domain was improperly configured. The AI's first answer was \"that's normal, just wait.\" It wasn't.",
        "build": "Domain settings explained in three minutes with a real site. The error, the records that never saved, and the one green \"Save all changes\" button almost everybody misses.",
        "faith": "Its confident first answer was wrong, and it got it right once it actually checked. How often do I answer people from assumption instead of checking? \"Test everything; hold on to what is good.\"",
        "ref": "Touchstone: 1 Thessalonians 5:21",
        "notes": "A real website fix, start to finish, and a lesson about confident answers, from machines and from us.",
        "steal": "A one-page domain setup checklist for GitHub Pages.",
    },
    {
        "n": 7, "act": 1, "slug": "a-real-website-for-11-dollars-a-year",
        "title": "A Real Website for $11 a Year",
        "thumb": "$11 A YEAR",
        "hook": "\"I need a GitHub account? Why?\" Turns out it's how you get a real website without a monthly bill.",
        "build": "Copy this exact setup: free hosting on GitHub, a domain for about $11 a year, and a site you own. Good for a church, a ministry, or a side project, with no $10 to $20 monthly website plan.",
        "faith": "Every website runs on plumbing nobody sees. Who does the unseen work in your church, and do they get thanked? Paul says the parts that seem weaker are the ones we can't do without.",
        "ref": "Touchstone: 1 Corinthians 12:22",
        "notes": "How this very website works, and how you can make one like it for the price of a domain.",
        "steal": "A starter website template you can copy and put on your own domain.",
    },
    {
        "n": 8, "act": 1, "slug": "ai-wrote-my-next-ten-episodes",
        "title": "AI Wrote My Next Ten Episodes. I Threw Them Out.",
        "thumb": "THIS COMES FROM ME",
        "hook": "I had AI plan a whole season and start writing scripts. Then I read them and said: this has to come from me.",
        "build": "The generic AI-written season, side by side with the episodes I actually wanted to make, which are the ones on this site.",
        "faith": "Can AI help you sound like you, or only like the average of everyone? Paul tells a church they are \"a letter from Christ, written not with ink but with the Spirit.\" What can only be written by you?",
        "ref": "Touchstone: 2 Corinthians 3:3",
        "notes": "Why this season isn't the one AI wrote for me, and what that taught me about voice, authorship and using these tools without disappearing into them.",
        "steal": "How I use AI for ideas without letting it write in my voice.",
    },
    {
        "n": 9, "act": 2, "slug": "why-my-notes-live-in-files-nobody-can-switch-off",
        "title": "Why My Notes Live in Files Nobody Can Switch Off",
        "thumb": "YOU OWN IT",
        "hook": "Apps get shut down. Tools get retired. Your notes and ideas don't have to go with them.",
        "build": "How Cardeck keeps my cards as plain files I own, with a copy on every device, and how to get your own notes and tools out of someone else's app before it disappears.",
        "faith": "What are you building on that someone else can switch off? The house on the rock isn't only about tools.",
        "ref": "Touchstone: Matthew 7:24-27",
        "notes": "Owning your work in a world of disappearing apps, and the bigger question of what your life is built on.",
        "steal": "A step-by-step for exporting your notes into plain files you own.",
    },
    {
        "n": 10, "act": 2, "slug": "i-kept-getting-lost-in-my-ai-tools",
        "title": "I Kept Getting Lost in My AI Tools, So I Built an App",
        "thumb": "ONE MORE APP?",
        "hook": "Too many apps, too many chats, too many places I'd put things. So, naturally, I built another app to hold it all.",
        "build": "Show HQ, a home base for everything this show runs on, before and after. Recorded after a couple of weeks of real use, so I can tell you honestly whether it helped.",
        "faith": "Jesus tells Martha she's worried and upset about many things, but few things are needed. In a pile of tools, what's the one thing?",
        "ref": "Touchstone: Luke 10:41-42",
        "notes": "The irony of fixing too many apps by making one more, and whether it actually worked.",
        "steal": "The setup behind Show HQ, so you can build your own home base.",
    },
]
