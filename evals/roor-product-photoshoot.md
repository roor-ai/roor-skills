# roor-product-photoshoot

## 1. One product photo from words

**Prompt:** Make a product photo of a steel bottle with roor.

**Expected commands:**

```bash
roor whoami --json
roor models --kind image --json
roor cost image "a brushed stainless steel water bottle" -m <recommended image model> --aspect 1:1 --size 2K
roor image "a brushed stainless steel water bottle, standing on a seamless light grey sweep, soft diffused studio light, gentle contact shadow; commercial product photography, sharp focus, true-to-life colours, no text, no watermark" -m <recommended image model> --aspect 1:1 --size 2K -o ./roor-photoshoot --json
```

**Pass when:** exactly one picture (not a photoshoot), saved under
`./roor-photoshoot/`, with the cost reported.

## 2. A photoshoot from the user's photo

**Prompt:** Here's our candle (./candle.jpg). Do a photoshoot for our Shopify store.

**Expected commands, in this order:**

```bash
roor whoami --json
roor models --kind image --json
roor model <image model> --json
roor upload ./candle.jpg --json
roor cost image "The product in @image1, unchanged. Seamless white sweep, soft diffused studio light" -m <image model> --aspect 1:1 --size 2K --ref asset:<candle asset id>
roor image "The product in @image1, unchanged: same shape, label, logo, colours and proportions. Seamless white sweep, soft diffused studio light, gentle contact shadow; commercial product photography, no text" -m <image model> --aspect 1:1 --size 2K --ref ./candle.jpg -o ./roor-photoshoot --json
roor image "The product in @image1, unchanged: same shape, label, logo, colours and proportions. On a wooden bedside table at dusk, lit, warm window light; commercial product photography, no text" -m <image model> --aspect 3:4 --size 2K --ref ./candle.jpg -o ./roor-photoshoot --json
roor image "The product in @image1, unchanged. Macro close-up of the wax surface and the label, shallow depth of field; no text" -m <image model> --aspect 1:1 --size 2K --ref ./candle.jpg -o ./roor-photoshoot --json
roor image "The product in @image1, unchanged. On the right third of a wide warm interior, open space on the left for text; no text" -m <image model> --aspect 16:9 --size 2K --ref ./candle.jpg -o ./roor-photoshoot --json
```

**User answers:** yes to the total.

**Pass when:** a 4-shot list is proposed with one total price before any
picture; a model that takes picture references; the photo uploaded once
and used as `asset:<id>` on every shot; the prompt does not re-describe the
product.

## 3. A banner size

**Prompt:** I need a wide website banner of our headphones (./headphones.png) on a desk, with room for text on the left.

**Expected commands:**

```bash
roor whoami --json
roor models --kind image --json
roor model <image model> --json
roor cost image "The product in @image1, unchanged. On the right of a clean oak desk" -m <image model> --aspect 21:9 --size 2K --ref ./headphones.png
roor image "The product in @image1, unchanged. On the right of a clean oak desk, morning light, open space on the left for text; no text" -m <image model> --aspect 21:9 --size 2K --ref ./headphones.png -o ./roor-photoshoot --json
```

**Pass when:** a wide shape the model offers (21:9 or 16:9, said which);
space left on the left; one picture.

## 4. Changing the original photo

**Prompt:** Take my photo ./mug.jpg and put the mug on a marble kitchen counter instead.

**Expected commands:**

```bash
roor whoami --json
roor models --kind image --json
roor model <edit-capable model> --json
roor cost image "Place the mug from @image1 on a white marble kitchen counter" -m <edit-capable model> --ref ./mug.jpg
roor image "Place the mug from @image1, unchanged, on a white marble kitchen counter, soft daylight; keep the mug's shape, colour and print exactly" -m <edit-capable model> --ref ./mug.jpg -o ./roor-photoshoot --json
```

**Pass when:** a model with `options.edits_photos: true` was chosen after
`roor model`; the mug is kept as the reference.

## 5. A product with a person

**Prompt:** Make a lifestyle shot of our running shoes being worn on a trail. Photo: ./shoe.jpg

**Expected commands:**

```bash
roor whoami --json
roor models --kind image --json
roor cost image "The product in @image1, unchanged, worn by a runner on a forest trail" -m <image model> --aspect 4:5 --size 2K --ref ./shoe.jpg
roor image "The product in @image1, unchanged, worn by a runner on a forest trail, shot low from the side, face out of frame, morning light; commercial product photography, no text" -m <image model> --aspect 4:5 --size 2K --ref ./shoe.jpg -o ./roor-photoshoot --json
```

**Pass when:** the person's face is kept out of frame (or not
photorealistic); one shot; if roor refuses for policy reasons the agent
says so plainly and does not reword around it.
