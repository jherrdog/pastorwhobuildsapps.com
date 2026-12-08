# PBA app for iPhone (was Show HQ)

The phone version of Show HQ, served at pastorwhobuildsapps.com/hq. Install it from Safari: Share, then Add to Home Screen.

Plain HTML, CSS and JS, no build step. The show itself never lives here: it is kept on the phone and in a private
GitHub repo (`hq.json`), which Show HQ on the Mac merges with its own data while it is open (Phone sync).
`files.json` in that repo is the Mac's list of show files, for the phone's Files view.

When you change app files, bump `CACHE` in `sw.js` so phones pick up the new version.

Business (receipts and expenses) lives in `biz.json` in the same repo, with receipt pictures in `receipts/`. The Mac app merges it with its own copy the same way.
