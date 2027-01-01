# Wrapped

Spotify-Wrapped-style Instagram stories that sum up Marcus Maldonado's year of shows. Built for 2026. This file is for whoever (probably an AI) makes the next one.

The output is a page on the site, `docs/wrapped/<year>/`, served at `marcus.band/wrapped/<year>/`. Visitors tap or use arrow keys to move through the stories, and can download each one as a 1080x1920 PNG. `marcus.band/wrapped/` redirects to the latest year.

**The page is unlisted on purpose.** It has `noindex, nofollow`, and nothing links to it: not the nav, other pages, the sitemap or the main README. Keep it that way unless Marcus says otherwise.

## Run it

Needs Node 20.11+ and Google Chrome installed.

```sh
npm install        # only if node_modules is missing
node build.mjs     # fetch sheet, compute, render, write docs/wrapped/<year>/ (a few seconds)
node test.mjs      # serves docs/ and checks downloads, navigation, phone sharing in Chrome
```

Run both after every change, then look at the images in `docs/wrapped/<year>/png/`. The test cannot see overlapping or ugly text.

## How it works

1. `build.mjs` reads the Google Sheet URL from `docs/assets/js/sheet.js`, the same source the live site uses, and downloads the CSV.
2. It keeps rows whose date starts with `YEAR`, and computes every number. Nothing is typed in by hand.
3. It writes the page, opens it in Chrome at `#still` (animations off), and screenshots each story into `png/`, plus `og.jpg` for link previews.
4. The download button fetches the matching PNG. On phones it is fetched as soon as a story opens, because browsers only allow sharing right after a tap.

The page is a snapshot. If the sheet changes, rebuild and commit. **Never edit `docs/wrapped/<year>/` by hand:** every build deletes and rewrites that folder, and the downloads would no longer match the screen.

| File | What it is |
|---|---|
| `build.mjs` | Data, statistics, map, rendering, assembly |
| `src/stories.js` | The stories: one object per story in `STORIES`, in order. Copy and layout live here |
| `src/viewer.js` | Navigation, scaling, download button |
| `src/style.css`, `src/page.html` | Styles and page shell |
| `src/latest.html` | The `/wrapped/` redirect |
| `assets/` | Photos (resized from `docs/assets/img`) and fonts |
| `stats.json` | Every computed number. Generated, gitignored |

`T(text, {x, y, w, h})` in `stories.js` sets Anton type into an exact box. Give one of `w` or `h` to keep proportions, or both to stretch it.

## The stories

1. Cover
2. Show count
3. Cities, with map
4. Miles
5. Farthest stage
6. Acts
7. Busiest month, as a guitar neck
8. Every show, on a tour tee
9. Summary

## How the numbers are defined

- **Show:** any row in the sheet for that year. Cancelled shows or rehearsals left in the sheet get counted.
- **Miles:** straight-line distance, out and back from Dallas. Shows on consecutive days count as one trip. The story says it is an estimate; keep that.
- **Lap of the Earth:** miles / 24,901.
- **States:** D.C. is counted separately ("9 states and D.C.").
- **Weeks:** different Monday-to-Sunday weeks with at least one show.
- **Ties between acts:** alphabetical.
- **Private shows** (`is_public` is not `TRUE`): show the city and date only, never the venue, as on the live site. Everything in `DATA` is readable in the page source, so never put a private show's act or venue next to its date there.

Final 2026 numbers, for comparison: 48 shows, 35 cities, 9 states and D.C., 23,194 miles, 12 acts, Don Louis 27, May busiest with 7, farthest Fairbanks at 3,063 miles.

## Making next year's

Set `YEAR` in `build.mjs` and build. That writes a new folder and points `/wrapped/` at it; 2026 stays as it is. Do not rebuild 2026 after changing the stories for a new year.

Then check what was written around 2026's data and will not adapt by itself:

- **Alaska.** The miles story colors the Alaska trip red and says so in its caption. With no Alaska trip, the caption is wrong.
- **Farthest stage.** The drawing is an aurora with snow and spruces. Redraw it for a different place. Only `AK` is spelled out as a state name; add others to that lookup.
- **Texas.** The cities story prints the top state's count next to the hardcoded word "Texas".
- **Map labels.** The labelled cities and their offsets are listed by hand. Labels for cities not in the data are skipped. Check for collisions.
- **Shows outside the US.** The map covers the US only, and the build will crash on a city elsewhere. The build (`at:` in `build.mjs`) also forces every longitude negative, which is wrong for Europe, Asia and so on.
- **Busiest month.** The neck fits 7 dots. With 8 or more shows in a month, they run off the edge.
- **Number words.** `WORDS` stops at twenty, and is used for the top city and the busiest month.
- **Every show.** Rows tighten as the list grows. Past about 60 shows the text will start to touch.
- **Days in the year.** The "one every N days" line uses 365.
- **Photos.** Use new ones if there are any. Crops are set by hand in `stories.js`.

Check the sheet before trusting the totals: missing minus signs on longitudes (this happened with D.C.), inconsistent city spellings (they count as separate cities), rehearsals, and missing shows. Ask Marcus whether the list is complete; in 2026 shows were added after the first version.

## Design, and what Marcus asked for

The look mixes the site (Anton, Inter, JetBrains Mono, off-white, near-black, brass) with Wrapped-style flat color and stretched type. Keep key text between y=220 and y=1670 so Instagram's interface does not cover it.

Feedback from 2026:

- The colored rings around the cover photo felt like a rainbow. They are now shades of one red.
- No captions that explain how to read a graphic ("taller band, more shows", "one dot per show"). Both were removed. The miles caption still has one.
- A weekend story (share of shows on Friday and Saturday) was cut. Do not bring it back without asking.
- No redundant numbers, such as a count beside "+ 7 more".
- Leave generous space between the big numbers on the summary.

## Idea for later: drop the build step

Considered in January 2027 and not done, because this was a one-off. The idea is for the page to read the sheet and calculate everything in the browser, like the tour page does. That would fit the site's "no build step" approach, and sheet edits would show up without a rebuild.

- **KPIs:** easy. Move the math from `build.mjs` into the page. `sheet.js` can't be used as is: it drops past shows and assumes the current year.
- **Map:** easy. Save the US outline once as a static file and place the dots in the browser.
- **Downloads:** the hard part. The browser would have to turn each story into a PNG with fonts and photos included. iPhone Safari is the risk, since it can leave those out.
- **Link preview:** `og.jpg` stays a fixed image. Take the numbers out of the page description, because they can't update.

Suggested order:

1. Make one story's download work in the browser, and try it on a real iPhone before anything else.
2. If it works, convert the rest and delete the build. If it doesn't, calculate the KPIs live and drop the download buttons.
3. Make the layouts flexible. In 2026, new shows broke several of them (number words, the acts title, the tee), and a live page has nobody checking first.
4. Use the live sheet during the year, then switch to a saved copy of the data once the year is final. Otherwise, cleaning up the sheet later changes an old page.
