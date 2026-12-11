---
name: roor-product-ad
description: |
  A short product ad clip with roor: the user's product photo becomes the
  first frame of a 5-10 second video with a deliberate camera move, with
  optional model-made sound and an optional voiceover in one of the user's
  voices. Drafts cheaply first, then makes the final.
  Use when the user asks for a product video, product ad, ad clip, promo
  video, a reel or short for a product, "animate my product photo", or a
  video ad for something they sell.
  Not for: still product photos (roor-product-photoshoot), dubbing an
  existing video (roor-dub-video), videos without a product (roor), a
  social set whose Story merely moves (roor-social-set).
allowed-tools: Bash(roor --version) Bash(roor whoami *) Bash(roor models *) Bash(roor model *) Bash(roor cost *) Bash(roor take *) Bash(roor takes *) Bash(roor voices *)
---

# roor product ad

Makes a short ad from a product with the `roor` CLI. The core `roor` skill
(`../roor/SKILL.md`; `roor:roor` in the Claude Code plugin) has sign-in,
prices, exit codes, where files are saved and how to report.

## Step 0

Do the `roor` skill's Step 0. Video costs real credits: always price it and
get a yes before making it.

## 1. The brief, in one pass

Work out, asking only for what is missing (one question at a time):

- **The product picture.** A photo the user gives, or an earlier roor take
  (`take:<id>`). With neither, offer to make one first with
  roor-product-photoshoot (a packshot or lifestyle shot), because a good
  first frame decides how good the ad is.
- **Where it runs**, which sets the shape: 9:16 for Reels, Shorts and
  TikTok; 1:1 or 4:5 for feeds; 16:9 for YouTube and websites.
- **Length:** 5 s by default; up to 10 s when asked and offered.
- **Sound:** silent, the model's own sound (`--audio`, where the model's
  `options.sound` is not null), or a voiceover script.

## 2. The model

```bash
roor models --kind video --json
roor model <id> --json
```

Pick a model with `start_frame: true` whose `aspect_ratios` has the shape
and whose `seconds` covers the length; prefer the `recommended` one. Note
`resolutions` (720p is the usual draft-and-share size, 1080p for final
delivery) and whether it makes sound (`options.sound`: null is silent;
`priced: true` means sound costs more).

## 3. Price, draft, then final

Videos are where money goes. The cheap path:

```bash
roor cost video "<motion prompt>" -m <id> --start ./product.jpg --duration 5 --aspect 9:16 --draft
roor video "<motion prompt>" -m <id> --start ./product.jpg --duration 5 --aspect 9:16 --draft -o ./roor-ad --json
```

Show the draft. If the user likes it:

```bash
roor cost final <draft take id> --to 1080p
roor final <draft take id> --to 1080p -o ./roor-ad --json
```

Only models whose `roor model <id> --json` has `options.draft` take
`--draft`; that field says which finals are offered (`finals`) and for how
many days (`days`). For a model without it, price the full video at 720p
instead and make that.

Tell the user both prices up front: "Draft ✦X now; the 1080p final is ✦Y
more if you like it."

## 4. Writing the motion prompt

The first frame already shows the product. **Describe motion, not the
scene again.**

```
<camera move>, <what moves in the scene>, <light change>, <pace>;
the product stays exactly as in the first frame, label sharp, no text
```

- Camera moves that sell products: slow push-in, slow orbit (30 degrees),
  dolly past, top-down reveal, rack focus from foreground to product.
- One move per clip. Two moves in 5 s look frantic.
- Small motion in the scene: steam, condensation running down, fabric in a
  breeze, light sweeping across the label, water splash at the base.
- End on the product, centred or in the space left for a logo.
- Keep people's faces out; roor may refuse realistic faces in references.

## 5. Voiceover (optional)

If the user wants a voice:

1. `roor voices --json` lists their voices (or use a sample file they give
   with `--voice ./sample.mp3`). Write a script that fits the length: about
   2.5 words a second, so 12 words for 5 s.
2. Price it: `roor cost audio speak "<script>" --voice <id>`.
3. `roor audio speak "<script>" --voice <id> -o ./roor-ad --json`.
4. Put the voice on the video locally if `ffmpeg` is installed:

```bash
ffmpeg -i ./roor-ad/<video>.mp4 -i ./roor-ad/<voice>.mp3 -c:v copy -c:a aac -map 0:v:0 -map 1:a:0 -shortest ./roor-ad/ad-with-voice.mp4
```

If `ffmpeg` is missing, hand over both files and say they need joining.

## 6. Report

> Draft (480p, 5 s, 9:16): `./roor-ad/roor-cmx….mp4`. ✦60 charged, ✦2,280 left.
> Want the 1080p final? That's ✦90 more.

After the final, give its path, its size and length, the total spent on the
ad, and the `studio_url`.
