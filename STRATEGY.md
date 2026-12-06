# STRATEGY.md — Draw the Cutest Puppy (entry 2)

## Intent (one sentence)
A puppy in soft falling snow wears a red knitted scarf, a snowflake melting
on its nose, rosy cheeks, looking up as snow falls — the viewer says "aww"
in the first second.

## Why this composition wins
- V1 ("Peek-over-blanket", r1 #214 → r2 #566) regressed because peekaboo is
  now crowded (#567 "Blanket Peeker Puppy" is the same mechanism) and its
  bottom third is a flat rose block. This entry keeps V1's winning ground —
  big open eyes, face forward — and wins on craft and originality instead.
- First glance: huge sparkling eyes looking up, rosy cheeks, a snowflake on
  the nose, and one red scarf on a cool blue field — the most distinctive
  64px read in a warm-palette field.
- Craft: falling snowflakes (15, counted), snow caps on ears and head, snow
  ground with a soft shadow, knitted scarf with band, stripe, knot, hanging
  tail and fringe that follows the tail's angle, paws resting on the snow.
- Originality: the only cool-palette entry among the challengers; a season
  story rather than another face on a plain background or another
  head-and-paws-over-a-rim (which is peekaboo by another name).
- Fit: clearly a cute puppy, drawn entirely with code.

## How it is built
`main.ts` (Node 22, stdlib only: `node:fs`, `node:zlib`) contains a small
rasterizer (discs, rotated ellipses, rounded rects, polygons, thick lines)
rendering at 2x supersampling, a hand-rolled PNG encoder (CRC32 + zlib
deflate), and the scene. It writes exactly one file:
`<MAKEFUN_OUTPUT_DIR>/entry.png` (default `/output/entry.png`), 1024x1024,
~23 KB — well under the 1 MiB gate.

## Panel (blind, 3 rubric judges, both presentation orders)
Four challengers were designed with different visual mechanisms (basket,
sleepy curl, bone hug, first snow) and panelled against V1 plus each other
(60 votes, panel_stats.py). "First snow" is the panel winner (BT 0.937,
top of the ranking) and the ONLY challenger all three judges pick over V1
in both orders: head-to-head vs V1 is 6-0, raw win rate 1.0,
Krippendorff alpha 1.0, flip 0%. The other three challengers beat V1 only
2-1 per judge set (raw 0.667, alpha -0.25) — their first-glance judge picks
V1. Full panel record: `~/workspace/makefun/puppy-work/v2/`.
