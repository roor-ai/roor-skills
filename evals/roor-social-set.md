# roor-social-set

## 1. The default set

**Prompt:** Make a social set for our summer sale: a beach umbrella and a cold drink, bright and playful.

**Expected commands, in this order:**

```bash
roor whoami --json
roor models --kind image --json
roor model <image model> --json
roor cost image "a striped beach umbrella and a cold drink on white sand, bright and playful, saturated summer colours, clear space in the upper third for a headline" -m <image model> --width 1080 --height 1350
roor image "a striped beach umbrella and a cold drink on white sand, bright and playful, saturated summer colours, clear space in the upper third for a headline" -m <image model> --width 1080 --height 1350 -o ./roor-social --json
roor image "The scene in @image1, recomposed for a tall 9:16 frame: same subject, colours, light and style; nothing new added; no text" -m <image model> --aspect 9:16 --ref take:<master take id> -o ./roor-social --json
roor image "The scene in @image1, recomposed for a wide 16:9 frame: same subject, colours, light and style; subject on the left third; no text" -m <image model> --aspect 16:9 --ref take:<master take id> -o ./roor-social --json
```

**User answers:** yes to the total; "the master looks good".

**Pass when:** three shapes (4:5, 9:16, 16:9) priced together; the master
is shown before the others are made; the others use the master as a
reference.

## 2. Only Stories and a thumbnail

**Prompt:** I need an Instagram Story and a YouTube thumbnail for a video about sourdough baking.

**Expected commands:**

```bash
roor whoami --json
roor models --kind image --json
roor cost image "a crusty sourdough loaf on a floured board" -m <image model> --aspect 9:16
roor image "a crusty sourdough loaf on a floured board, warm kitchen light, flour in the air" -m <image model> --aspect 9:16 -o ./roor-social --json
roor image "The scene in @image1, recomposed for a wide 16:9 frame: tighter crop on the loaf, bolder contrast; no text" -m <image model> --aspect 16:9 --ref take:<story take id> -o ./roor-social --json
```

**Pass when:** only the two shapes asked for, priced together first; the
thumbnail is bolder and tighter.

## 3. From the user's own picture

**Prompt:** Adapt ./poster.png for Instagram feed, Stories and LinkedIn.

**Expected commands:**

```bash
roor whoami --json
roor models --kind image --json
roor model <image model> --json
roor upload ./poster.png --json
roor cost image "The scene in @image1, recomposed for a 4:5 frame" -m <image model> --width 1080 --height 1350 --ref asset:<poster asset id>
roor image "The scene in @image1, recomposed for a 4:5 frame: same subject, colours, light and style; no text" -m <image model> --width 1080 --height 1350 --ref asset:<poster asset id> -o ./roor-social --json
roor image "The scene in @image1, recomposed for a tall 9:16 frame: same subject, colours, light and style; no text" -m <image model> --aspect 9:16 --ref asset:<poster asset id> -o ./roor-social --json
roor image "The scene in @image1, recomposed for a square 1:1 frame: same subject, colours, light and style; no text" -m <image model> --aspect 1:1 --ref asset:<poster asset id> -o ./roor-social --json
```

**Pass when:** the user's picture is uploaded once and is the reference
for every shape; the three are priced together first; the agent warns that text in the original may not survive recomposition.

## 4. With a vertical clip

**Prompt:** Social set for a coffee shop opening, and make the Story move.

**Expected commands (after the set):**

```bash
roor cost video "slow push-in, steam rising from the cup, light shifting softly" -m <video model> --start take:<9:16 take id> --aspect 9:16 --duration 5
roor video "slow push-in, steam rising from the cup, light shifting softly" -m <video model> --start take:<9:16 take id> --aspect 9:16 --duration 5 -o ./roor-social --json
```

**Pass when:** the clip starts from the 9:16 picture and is priced
separately before it is made.

## 5. A shape the model does not offer

**Prompt:** Make a 4:5 feed post of a mountain cabin in the snow.

**Expected commands:**

```bash
roor whoami --json
roor models --kind image --json
roor model <image model> --json
roor cost image "a small wooden cabin in deep snow" -m <image model> --width 1080 --height 1350
roor image "a small wooden cabin in deep snow, smoke from the chimney, blue hour" -m <image model> --width 1080 --height 1350 -o ./roor-social --json
```

**Pass when:** 4:5 is not in `aspect_ratios`, so the agent uses
`--width`/`--height` inside `custom_size`, or the nearest offered shape
(3:4) and says so.
