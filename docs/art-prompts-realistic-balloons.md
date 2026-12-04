# Art prompt: realistic balloons for the gate

Written 4 Dec 2026. The balloons that drift up the party hero are already real pictures (from the owner's sheets). The single balloons on the gate (the one the guest taps to open the invitation) are still drawn in code, and they read as flat. This sheet replaces them.

Same rules as `art-prompts-mascot-and-birthday.md`: our own pictures only, no "in the style of" a living artist, studio or film. Transparent background. If the tool paints a grey-and-white checkerboard, send it anyway, we remove it. Never ask for a green background.

## 1. One sheet of single balloons

Save as `balloons-single.png`, square, transparent background:

> A sheet of six separate single helium balloons floating upright on a transparent background, with wide empty space between them so each one can be cut out. Realistic glossy latex balloons, photographed look: a soft window-light highlight on the upper left of each, a small bright reflection, subtle see-through depth at the edges, a tiny knotted neck and a thin curling ribbon below. Colours, one balloon each: dusky rose pink, deep wine red, warm gold, soft peach, dusty mauve, deep navy. No two touch. No people, no text, no letters, no watermark, no background.

## 2. A heart foil balloon (optional)

Save as `balloon-heart.png`, square, transparent background:

> One shiny heart-shaped foil balloon in rose gold, floating upright on a transparent background, realistic metallic reflections and the small crimped seam round the edge, a thin curling ribbon below. No text, no letters, no watermark, no background.

## When it arrives

Cut each balloon out (the sheet's cutting script is not kept; Pillow only, no numpy, as for the party stickers), save as WebP under 20 KB in `docs-site/public/invitation/`, add the names to `scenes/partyArt.ts` and use them in `PartyGate.tsx` in place of `BalloonArt`.

## Making them with vidIQ instead

The vidIQ connector can generate an image (22 to 28 credits each; transparent background only with the `gpt_image_2_6` model). On 4 Dec 2026 the balance was 10 credits; the renewable 150 come back on 6 Dec 2026. Ask the owner before spending any, and before choosing a model.
