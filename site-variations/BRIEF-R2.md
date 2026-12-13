# Rose round 2: three new variations (E, F, G), 2026-12-13

## What Bobby asked (verbatim)
"Give three variations of this site. The principles of the framework of the roster stays the same as the ones we've created so far. In terms of my likes and dislikes from the past month of creating sites. Study each one, and my comments specifically. I like the structure of what we did for Climate Control. In terms of the context setup. This does not mean replace the site design, or visual. Which it seems you have. Take the information gathered from my comments, and apply it using a whole different visual layout. Don't make the video landing page very complicated. It should be nice, interactive, and professional. Where the owner does not think this is too much, nor think was this needed? It should be a subtle, and creative process."

## What that means
1. **Keep Climate's content structure** (the order and job of each section). Demo D (`variations/d-film/index.html`) already holds that structure filled with Rose's true content. Read it for the content and order **only**.
2. **Do NOT copy D's or Climate's look**: no Libre Caslon/Hanken, no paper+navy+red D palette, no large-photo services with a progress meter, no black logo-lock stage, no timed stack-in choreography copied, no paced-scroll engine. D got the visual wrong by cloning Climate. Your look comes entirely from your assigned library reference.
3. **The film is subtle.** One gentle, interactive moment, never a long pinned sequence. The owner should think "that's nice", never "that's a lot" or "was that needed?". No scroll lock, no glide/snap engine, native scroll everywhere. The visitor reaches the intro words and Call/Book within one short scroll (or on the first screen).

## The structure to keep (from Climate `season/`, as D has it with Rose content)
1. Landing film + layered intro: where (Hamden, CT), what (plumbing & heating, 24 hours), who (Dave Rose, the owner), then Book online + Call, then trust points (4.6★ 19 Google reviews, licensed, family-owned since 2004), then detail facts.
2. Pain stage: "Winter finds the weak spot." with the customer's real problems (no heat, frozen pipe, no hot water, a drain backing up) then the turn: "Then you call Dave."
3. One Google review statement, given room.
4. Services: all 7, one at a time or compact, each with one picture doing one job (format from YOUR reference, compact on phones ≤ ~1,100 px).
5. "What you can count on": the figures (since 2004, 35+ years, 24/7, 4.6 from 19), each once on the page.
6. How a visit goes: 4 customer steps (call → Dave looks and explains → practical fix, price explained first → clean up and follow-up) — only ledger-true wording.
7. Price answer (no figures).
8. One featured customer quote with the logo moment, in your reference's own way (not D's black lock).
9. Reviews (each once on the page; "Read all 19 on Google").
10. Where he works (Hamden, New Haven County, ~30 miles) + 4-question FAQ directly above the footer.
11. Footer: name, phone, email, hours, licences, seasonal line, "Design demo for review. Not the live site."

Header: frosted see-through on every width, holding the only persistent Call + Book pair. Book → `../book/`. Call → `tel:+12039962129`.

## Bobby's standing likes and refusals (from `../../climate-home-solutions/research/owner-taste-digest.md`, `~/.claude/skills/cinematic-company-websites/references/owner-iteration-lessons.md`, `presentation-principles.md`, `../BOBBY-PRINCIPLES.md` — skim all four, they bind)
- Loved: a pain stage that ends on the owner's name; word-by-word Google review; compact services with one strong picture; figures with a good entrance; full-screen frosted reviews; organized, intentional, calm; customer-first wording; ~60% information / 40% immersive.
- Refused: cards as default; pills on labels; stacked full-width photos; oval/blob masks; wavy lines; rotating hero; text panel over the hero film; sideways-moving text; cut-off words; repeated sentences or facts on one page; heavy blur; grey placeholders; "illustration" labels; AI people as staff/customers; Instrument Serif and script fonts; Fraunces; sci-fi or black-and-white imagery; scroll that is too fast or hijacked; "too much going on".
- Words: about 350–450 on the home page. Two-line headings max. One label per section.

## Truth
Only facts in `../CLAIMS.md` and the copy bank in `BRIEF.md` (same folder). Reviews: only those cleared in CLAIMS.md, word for word, with name, "Google" and relative date. No prices, no response-time promises, no warranties, no AC refrigerant promises, no BBB, no Yelp. Generated images are scenes, never captioned as Rose's work. The Karen Kosminoff "messes" excerpt is NOT cleared.

## Media you may use (0 credits; no new generation)
- Film frames (Omni take 2, 80 frames, cut from 4K): `variations/shared/film/fa-d/NNN.webp|jpg` (1280×720 desktop), `fa-dh/NNN.webp` (1920×1080 HD), `fa-m/NNN.webp|jpg` (720×1280 phone window), `fa-mh/NNN.webp` (1080×1920). NNN = 000–079. **Never use frames 34–39** (a soft double exposure). Frames 0–29: bright daylight, snowy brick path, slow push toward the open bulkhead with warm-lit stairs. Frames 40–79: the stone basement settling on the green boiler, warm bulb.
- Stills: `variations/shared/media/` (see BRIEF.md table) and D's service images in `variations/d-film/media/svc-*` (you may copy those you need into your folder; each image once on the page).
- Logo: `shared/media/rose-logo*.png`, `rose-mark*.png`.
- Phones: same film, the `fa-m` window. Canvas or `<img>` frames, never `<video>`. Runs under Reduce Motion too.

## Your assignment (one each)
- **E `e-hearth/`: motion-341 "Drift"** (`~/reference-library-2026-10-13/refs/motion-341/`). Warm stacked sheets: full-bleed film hero, a warm sheet with rounded top riding up over it, then a section on a fixed blurred backdrop with a sticky left column and frosted cards sliding in. **Film moment:** frames 0→29 scrubbed by the first ~0.8 screen of scroll as the sheet rides up over the hero (a gentle push toward the lit bulkhead). Nothing pinned beyond that. Swap the reference's Instrument Serif italic accent for another refined serif italic (not Instrument Serif, not Fraunces, not a script). Keep its sans, its three low-contrast warm surfaces, the sheet overlap and the sticky narrative column (good for "How a visit goes" or services).
- **F `f-screen/`: motion-032 "Prisma"** (`refs/motion-032/`). Dark cinema: inset rounded framed film with fine grain, a giant cream "Rose" wordmark pulling up at bottom-left like a title card, a centred manifesto card whose body brightens letter by letter with scroll, a 4-up strip that scales in. **Film moment:** on load the framed film plays frames 0→29 once, slowly (~3.5 s, eased), arriving at the lit bulkhead and holding there; the wordmark pulls up as it lands. After that the film responds only gently (a few frames of drift with pointer/tilt or the first 0.3 screen of scroll). Imagery stays warm and in colour (no black-and-white). Avoid looking like X-Treme Temp (black/white/red giant wordmark): the accent here is cream and ember from the film, Rose red only on the Call button. Swap Instrument Serif italic for another serif italic.
- **G `g-sheet/`: motion-330 "Mistveil"** (`refs/motion-330/`). A ruled print sheet: warm paper, 1px hairline frame, a centred two-line headline over a film plate that "develops" (clip from 12% + fade), hatch bands as dividers, bordered table rows for facts and footer. Extend its print-specimen language to the whole page (ruled tables, hairline cells, INK/LIFT/WIPE entrances by role). **Film moment:** the plate develops on load on frame 40 (the basement), then the first ~0.7 screen of scroll settles the camera 40→79 onto the boiler, inside the plate (not full-bleed). Keep the plate in colour (the reference's halftone monochrome is refused); you may add a very light paper grain. Hatch bands must read as deliberate print rules, never thin stray lines.

## Rules for all three
- Plain HTML/CSS/JS, no build step, no runtime CDN, fonts self-hosted (OFL), relative paths. `<meta name="robots" content="noindex, nofollow">`. Include `../shared/season.js` with `data-season` hooks like D.
- First screen: "Plumbing & heating · Hamden, CT", "4.6 ★ · 19 Google reviews", headline, Call + Book (one pair visible). No hero text panel.
- Every section distinct from its neighbour; at most one card section; each image once; each fact once per page; 4-question FAQ above the footer.
- Motion: transform/opacity only on big layers, no infinite animations on hidden/fixed layers, idle draws ~0. Entrances ≤0.5 s delay, ≤1 s fade.
- Do not touch other variation folders or `shared/` (read only). Do not publish or push anything.

## Check before you report (write results into `<folder>/NOTES.md`)
Playwright Chrome 1440×900 and WebKit iPhone 13 (390×844), Reduce Motion on and off: 0 console errors, 0 failed requests, no sideways scroll, one h1, one Call+Book pair on the first screen, film frames advance and reverse, no cut-off words, services phone height. Screenshots in `../qa/<folder>/`: desktop and phone at top, 25/50/75/100%, and a mid-film frame. Also save `../qa/<folder>/board.jpg`: desktop top + phone top side by side, labelled. NOTES.md: concept in one line, what is kept from the reference, what was swapped and why, what to watch, known limits, home word count.
