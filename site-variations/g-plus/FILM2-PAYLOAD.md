# G+ film v2: payload waiting for Bobby's yes (Dec 14)

Bobby: the opening video "seems too out of place compared to the theme of the website's colors", frames "read as AI… blurry… not realistic", wants the Rose logo somewhere subtle, and "make it so the customer thinks, wow they put their time into this".

## Why the current film reads as AI (from qa/d-film/film-frames-sheet.jpg)
1. **The move is too long for 8 seconds.** Going from the yard, down the stairs and into the basement forces the model to invent geometry. At frames 34–39 the stairwell melts into a doorway (a ghosted double exposure).
2. **It was made at 720p and then upscaled.** The upscale sharpens edges but can't add real detail, so stone, pipes and snow turn to smooth mush.
3. **The colour fights the page.** It is golden-hour orange and brown, while G+ is cold blue-grey paper warming to cream, with navy and rose red.
4. **The prompt asked for "photorealistic"** but not for a real camera, so the model blurred everything that wasn't the focal point.

## The new film: "Cold house → Dave's on it" (two short clips)
The colour follows the page itself: cold blue hour outside, warm cream light at the boiler.

- **Clip 1 (outside, 8 s):** a Hamden cape at blue hour, with snow, cool blue-grey light, one porch lamp and the cellar bulkhead closed. The camera walks slowly up the path to the bulkhead, the doors stand open, and warm light comes up from the stairs. It ends at the top of the stairs.
- **Clip 2 (inside, 8 s):** from the top of the stairs, down and across a whitewashed stone basement to the boiler. The burner is lit, warm cream light fills the room, and the camera holds on the boiler.
- The two clips share one middle keyframe (the top of the stairs), so they join with no morph. Each clip covers only a short distance.

**The Rose logo, subtle and true to the trade:** a small round "Rose Plumbing & Heating" service sticker on the boiler jacket, the kind a heating company leaves after a service. I'll place Rose's real logo file (`media/rose-mark.png`) on the end keyframe myself, then lay it crisply over the final held frames so the video model can't smear it. Nothing is presented as Rose's actual customer or job.

## Keyframes: 0 credits
- Nano Banana 3, 16:9, 2K, x2. That's 3 frames (start, middle, end) at 2 takes each. The cost line read 0 credits on Dec 12.
- **Prompt core for every frame:** "Shot on a full-frame cinema camera, 35mm lens at f/4, deep focus with everything in the frame sharp, real materials with fine texture (individual bricks, mortar, wood grain, snow crystals), natural light only, slight film grain, no CGI look, no smoothing, no bloom, no haze, unbranded equipment with no readable text, no people, no hands."
- **Palette line:** "cool blue-grey winter blue hour outside (#E4EAEE), warm cream tungsten inside (#F3E8D8), deep navy shadows."

## Video: needs Bobby's yes (read in Flow Dec 14, settings only, nothing submitted)
| Option | Model | Settings | Cost line |
|---|---|---|---|
| **A (recommended)** | Omni 1.2 Flash, Frames | 16:9 · 720p · 8 s · x2, **per clip** | 48 credits per clip → **96**, plus the 4K upscale of the chosen take per clip (50 each on Dec 12) → **about 196 total** |
| B (cheaper test) | Veo 3.1 Lite, Frames | 16:9 · 8 s · x2, per clip | 10 per clip → **20**, plus its upscale cost (read before running) |

**Video prompt core:** "One continuous locked-steady gimbal move, no cuts, no dissolves, no morphing. Start exactly on the first frame and end exactly on the last frame, then hold. The geometry stays rigid: the walls, steps, pipes and boiler never change shape. Everything stays sharp and in focus. Real camera motion blur only. Natural light, film grain. No people, no text, no logos."

One submission per yes; no automatic retries.
