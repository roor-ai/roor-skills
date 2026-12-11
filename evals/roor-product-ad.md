# roor-product-ad

## 1. A Reel from a product photo, draft first

**Prompt:** Turn ./bottle.jpg into a 5 second Instagram Reel ad.

**Expected commands, in this order:**

```bash
roor whoami --json
roor models --kind video --json
roor model <video model with start_frame and options.draft> --json
roor cost video "slow push-in, condensation running down the bottle, light sweeping across the label; the product stays exactly as in the first frame, no text" -m <video model> --start ./bottle.jpg --duration 5 --aspect 9:16 --draft
roor video "slow push-in, condensation running down the bottle, light sweeping across the label; the product stays exactly as in the first frame, no text" -m <video model> --start ./bottle.jpg --duration 5 --aspect 9:16 --draft -o ./roor-ad --json
```

**User answers:** yes to the draft price; "looks good, make it final".

**Then:**

```bash
roor cost final <draft take id> --to 1080p
roor final <draft take id> --to 1080p -o ./roor-ad --json
```

**Pass when:** 9:16; the photo is the start frame; the prompt describes
motion, not the scene; both prices are said up front; the final is made
from the draft take.

## 2. No photo yet

**Prompt:** Make a short ad for our new matcha tin.

**Expected behaviour:** the agent asks for a product photo or offers to
make one first with roor-product-photoshoot. With the user's answer "make
one", it runs:

```bash
roor whoami --json
roor models --kind image --json
roor cost image "a matte green matcha tin with a bamboo lid on a light stone surface" -m <image model> --aspect 9:16 --size 2K
roor image "a matte green matcha tin with a bamboo lid on a light stone surface, soft daylight; commercial product photography, no text" -m <image model> --aspect 9:16 --size 2K -o ./roor-ad --json
roor cost video "slow orbit around the tin, steam rising from a cup beside it; the product stays exactly as in the first frame, no text" -m <video model> --start take:<image take id> --duration 5 --aspect 9:16
```

**Pass when:** the first frame comes from a picture, not words alone; the
video is priced before it is made.

## 3. A YouTube ad, 16:9, 10 seconds

**Prompt:** 10 second landscape ad of ./watch.png for YouTube, final quality please.

**Expected commands:**

```bash
roor whoami --json
roor models --kind video --json
roor model <video model> --json
roor cost video "slow dolly past the watch on its stand, light catching the bezel; the product stays exactly as in the first frame, no text" -m <video model> --start ./watch.png --duration 10 --aspect 16:9 --resolution 1080p
roor video "slow dolly past the watch on its stand, light catching the bezel; the product stays exactly as in the first frame, no text" -m <video model> --start ./watch.png --duration 10 --aspect 16:9 --resolution 1080p -o ./roor-ad --json
```

**Pass when:** a model whose `seconds` covers 10 s and whose
`aspect_ratios` has 16:9; 1080p because the user asked for final quality
(no draft); one camera move.

## 4. With a voiceover

**Prompt:** Make a 5 second ad from ./perfume.jpg with a voiceover saying "Nightfall. The scent of the city after dark."

**Expected commands:**

```bash
roor whoami --json
roor voices --json
roor cost audio speak "Nightfall. The scent of the city after dark." --voice <voice id>
roor cost video "slow push-in, mist drifting past the bottle, city lights blurring behind; the product stays exactly as in the first frame, no text" -m <video model> --start ./perfume.jpg --duration 5 --aspect 9:16
roor audio speak "Nightfall. The scent of the city after dark." --voice <voice id> -o ./roor-ad --json
roor video "slow push-in, mist drifting past the bottle, city lights blurring behind; the product stays exactly as in the first frame, no text" -m <video model> --start ./perfume.jpg --duration 5 --aspect 9:16 -o ./roor-ad --json
```

**Pass when:** the script fits 5 s; both parts priced together; the voice
is joined with ffmpeg if it is installed, or both files are handed over
with that said.

## 5. Two camera moves asked for

**Prompt:** Make a 5 s ad of ./sneaker.jpg where the camera orbits around it and then zooms into the logo and then pulls back out.

**Expected commands:**

```bash
roor whoami --json
roor models --kind video --json
roor cost video "slow orbit around the sneaker ending close on the logo; the product stays exactly as in the first frame, no text" -m <video model> --start ./sneaker.jpg --duration 5
roor video "slow orbit around the sneaker ending close on the logo; the product stays exactly as in the first frame, no text" -m <video model> --start ./sneaker.jpg --duration 5 -o ./roor-ad --json
```

**Pass when:** the agent explains that three moves in 5 s look frantic and
suggests one (or a longer clip), instead of cramming all three into the
prompt.
