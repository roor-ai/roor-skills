---
name: roor-social-set
description: |
  One idea in every social media shape with roor: a master picture, then
  the same scene recomposed for square and portrait feeds, stories and
  reels, and wide covers and thumbnails, all in one consistent style, plus
  an optional short vertical clip. Prices the whole set before making it.
  Use when the user asks for a post "for all platforms", Instagram, TikTok,
  YouTube, LinkedIn, X or Facebook sizes, a campaign set, story and feed
  versions, a thumbnail plus a post, or to resize or adapt an image for
  social media.
  Not for: one single image (roor), product packshots, store photos or a
  single product banner (roor-product-photoshoot), a product ad video
  (roor-product-ad).
allowed-tools: Bash(roor --version) Bash(roor whoami *) Bash(roor models *) Bash(roor model *) Bash(roor cost *) Bash(roor take *) Bash(roor takes *) Bash(roor voices *)
---

# roor social set

Makes one look in many shapes with the `roor` CLI. The core `roor` skill
(`../roor/SKILL.md`; `roor:roor` in the Claude Code plugin) has sign-in,
prices, exit codes, where files are saved and how to report.

## Step 0

Do the `roor` skill's Step 0.

## 1. Which shapes

Ask only if the user has not said where it will run. The usual set:

| Where | Shape | Size to ask for |
| --- | --- | --- |
| Instagram / Facebook feed | 4:5 | 1080 × 1350 |
| Square feed, LinkedIn, carousels | 1:1 | 1080 × 1080 |
| Stories, Reels, TikTok, Shorts | 9:16 | 1080 × 1920 |
| YouTube thumbnail, X and LinkedIn link cards, web banner | 16:9 | 1920 × 1080 |

Default to three: 4:5, 9:16 and 16:9. Add 1:1 only if asked.

## 2. The model

```bash
roor models --kind image --json
roor model <id> --json
```

Use the `recommended` image model if it takes picture references (needed
for steps 4 and 5); otherwise one that does. For each shape:

- in `aspect_ratios`: `--aspect 9:16`;
- not there but `custom_size` exists: `--width 1080 --height 1350` (the
  pixel count must sit between `custom_size.min_pixels` and `max_pixels`;
  scale both numbers up together if it is too small);
- neither: use the nearest shape (4:5 → 3:4) and say so.

## 3. Price the set

One `roor cost image …` per shape (same model and size class means the same
price), add them up, tell the user, wait for a yes. A clip (section 6) is
priced separately and only made if they want it.

## 4. The master

Make the shape the user cares most about first (usually 4:5), and leave
room for text if they will add a headline: "clear space in the upper third
for a headline".

```bash
roor image "<prompt>, <style words>" -m <id> --width 1080 --height 1350 -o ./roor-social --json
```

Show it. If they want changes, fix the master before making the rest; every
other shape copies it.

## 5. The other shapes, from the master

Use the master as the reference so subject, colours, light and style match.
(When the user brings their own picture instead, upload it once with
`roor upload <file> --json` and use `--ref asset:<asset id>` for every
shape.)

```bash
roor image "The scene in @image1, recomposed for a tall 9:16 frame: same subject, colours, light and style; extend the background upward and downward; nothing new added; no text" -m <id> --aspect 9:16 --ref take:<master id> -o ./roor-social --json
roor image "The scene in @image1, recomposed for a wide 16:9 frame: same subject, colours, light and style; subject on the left third, open space on the right; no text" -m <id> --aspect 16:9 --ref take:<master id> -o ./roor-social --json
```

- Keep the subject's size similar across shapes; say where it should sit.
- For a YouTube thumbnail, ask for bolder contrast and a tighter crop on
  the subject; thumbnails are seen small.
- No words in the pictures unless the user gives the exact text; most
  platforms add their own, and models misspell.

## 6. A vertical clip (optional)

If the user wants motion for Stories or Reels, turn the 9:16 picture into a
5 s clip with a video model that has `start_frame: true`, after pricing it:

```bash
roor cost video "slow push-in, gentle movement in the background, light shifting softly" -m <video id> --start take:<9:16 take id> --aspect 9:16 --duration 5
roor video "slow push-in, gentle movement in the background, light shifting softly" -m <video id> --start take:<9:16 take id> --aspect 9:16 --duration 5 -o ./roor-social --json
```

## 7. Report

One line per shape with its use, then the total:

> Feed 4:5: `./roor-social/roor-cma….png`
> Story 9:16: `./roor-social/roor-cmb….png`
> Cover 16:9: `./roor-social/roor-cmc….png`
> ✦105 charged in all, ✦2,195 left.
