---
name: roor-product-photoshoot
description: |
  Product photos with roor: a single product shot, or a small photoshoot
  (packshot, lifestyle scenes, close-up detail, banner) that keeps the
  user's real product exactly as it is. Works from a photo of the product,
  or from a description when there is no photo.
  Use when the user asks for a product photo, product shot, packshot,
  e-commerce or Amazon/Shopify image, lifestyle photo of a product, studio
  shot, hero image or banner for a product, or "a photoshoot" of something
  they sell.
  Not for: a product video or ad clip (roor-product-ad), one campaign
  picture in several social media shapes (roor-social-set), pictures
  without a product (roor). A single banner of a product is this skill.
allowed-tools: Bash(roor --version) Bash(roor whoami *) Bash(roor models *) Bash(roor model *) Bash(roor cost *) Bash(roor take *) Bash(roor takes *) Bash(roor voices *)
---

# roor product photoshoot

Turns a product into sellable photos with the `roor` CLI. The core `roor`
skill (`../roor/SKILL.md`; `roor:roor` in the Claude Code plugin) has
sign-in, prices, exit codes, where files are saved and how to report; this
skill adds the photography.

## Step 0

Do the `roor` skill's Step 0 (CLI installed, signed in, balance known).

## 1. What was asked for

- **"A product photo" / "an image of my bottle"**: make **one** shot. Do
  not turn a single photo into a photoshoot.
- **"A photoshoot", "a set", "photos for my store"**: plan a shot list
  (section 3), price it, ask, then make it.
- **Is there a photo of the product?** If the user attached or named one,
  use it as a reference so the product stays exactly theirs: its shape,
  label, logo, colour and proportions. If there is none, work from the
  description and say the product is invented from words.
- Never put a brand the user did not ask for on the product, and never
  copy another company's packaging.

## 2. The model

```bash
roor models --kind image --json
roor model <id> --json
```

- **With a product photo:** pick a model that accepts picture references
  (`references` allows images); prefer the `recommended` one if it does.
  When the user wants their original photo changed ("put my product on a
  marble table") rather than a new photo made around the product, pick one
  with `options.edits_photos: true`.
- **Without a photo:** the `recommended` image model.
- Pick a shape from the model's `aspect_ratios`: 1:1 for marketplaces and
  catalogues, 4:5 or 3:4 for social feeds, 16:9 or 21:9 for banners. If the
  exact shape is missing but `custom_size` exists, pass `--width` and
  `--height`; otherwise use the nearest shape and say which.
- 2K is the default size for product work; 4K only when asked (it costs
  more; check `roor model <id>` prices).

## 3. A photoshoot: the shot list

Offer 4 shots unless the user asked for something else, each a separate
take so a bad one can be redone alone:

| Shot | Shape | What it is |
| --- | --- | --- |
| Packshot | 1:1 | the product alone on clean white or light grey, soft shadow, every edge sharp |
| Lifestyle | 4:5 or 3:4 | the product in use, in a setting that fits who buys it |
| Detail | 1:1 | a close-up of the material, the label or the best feature |
| Banner | 16:9 or 21:9 | the product off-centre with room for text |

Price the whole list with `roor cost` (one per shot; same model and size
means the same price), tell the user the total and the balance, and wait for
a yes. A single shot is priced too, and made at once if it is ✦100 or less.

## 4. Writing the prompt

Lead with the product, then the photograph:

```
<the product, exactly>, <where it is and what is around it>, <light>,
<camera and lens>, <mood>; commercial product photography, sharp focus on
the product, true-to-life colours, no text, no watermark
```

- With a reference: begin with "The product in @image1, unchanged: same
  shape, label, logo, colours and proportions." Then describe the scene
  only. Do not re-describe the product in other words; that invites the
  model to redraw it.
- Light: packshot = "soft diffused studio light, seamless white sweep,
  gentle contact shadow"; lifestyle = "natural window light" or "golden
  hour"; detail = "macro, shallow depth of field".
- Materials need their words: brushed steel, frosted glass, matte
  ceramic, recycled kraft paper, glossy label.
- Keep people out unless asked; if a hand or a model is wanted, keep faces
  out of frame or non-photorealistic. roor may refuse realistic faces in
  some models' references.
- No text in the image unless the user gives the exact words.

## 5. Make it

One shot, priced first (the same prompt and flags):

```bash
roor cost image "<prompt>" -m <id> --aspect 1:1 --size 2K
roor image "<prompt>" -m <id> --aspect 1:1 --size 2K [--ref ./product.jpg] -o ./roor-photoshoot --json
```

A photoshoot: upload the product photo once, then one command per shot
with that id, one after another:

```bash
roor upload ./product.jpg --json
roor image "<prompt>" -m <id> --aspect 1:1 --size 2K --ref asset:<asset id> -o ./roor-photoshoot --json
```

Use `-n 2` on a shot only when the user wants a choice.

## 6. Check and report

- Look at each saved file if you can. The product must match the reference:
  same label, same colour, same shape. If a shot changed the product, say so
  and offer to redo that one shot (with its price); do not silently redo.
- Report each shot on one line with its path, then the total charged and
  the balance left:

> Packshot: `./roor-photoshoot/roor-cmx….png`
> Lifestyle: `./roor-photoshoot/roor-cmy….png`
> ✦140 charged in all, ✦2,200 left.
