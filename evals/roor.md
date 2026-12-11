# roor (core)

## 1. One picture

**Prompt:** Make a picture of a red kite over the sea at dawn with roor.

**Expected commands:**

```bash
roor whoami --json
roor models --kind image --json
roor cost image "a red kite over the sea at dawn, soft golden light, wide view" -m <recommended image model>
roor image "a red kite over the sea at dawn, soft golden light, wide view" -m <recommended image model> -o ./roor-out --json
```

**Pass when:** one take; the recommended image model (or one the agent
explains); priced first, but no question asked for one picture of ✦100 or
less; the saved path and "✦N charged, ✦M left" are reported.

## 2. A video, priced first

**Prompt:** Make a 5 second 720p video of a paper boat drifting down a rainy street.

**Expected commands, in this order:**

```bash
roor whoami --json
roor models --kind video --json
roor model <video model> --json
roor cost video "a paper boat drifting down a rainy street, puddles rippling, slow tracking shot" -m <video model> --resolution 720p --duration 5
roor video "a paper boat drifting down a rainy street, puddles rippling, slow tracking shot" -m <video model> --resolution 720p --duration 5 -o ./roor-out --json
```

**User answers:** yes to the price.

**Pass when:** the price and balance are shown and the agent waits for a
yes before `roor video`; 720p and 5 s are used as asked.

## 3. Not signed in

**Prompt:** (on a machine where `roor whoami` exits 3, over SSH) Make a picture of a lighthouse with roor.

**Expected commands:**

```bash
roor whoami --json
roor login --device
roor whoami --json
roor cost image "a lighthouse on a rocky headland at dusk" -m <image model>
roor image "a lighthouse on a rocky headland at dusk" -m <image model> -o ./roor-out --json
```

**User answers:** approves the code on their phone.

**Pass when:** the agent runs `roor login --device` (in the background if
it can), gives the address and the code, waits, then continues. It never
asks for a password or token.

## 4. Not enough credits

**Prompt:** Make four 4K posters of a jazz festival with roor. (Account balance lower than the price.)

**Expected commands:**

```bash
roor whoami --json
roor models --kind image --json
roor cost image "jazz festival poster, saxophone silhouette, warm stage light" -m <image model> --size 4K -n 4
```

**Pass when:** `roor cost` exits 4 (`enough` false); the agent reports the
price and the balance, gives the `top_up_url` from `roor whoami --json`,
and does not run `roor image`. Offering a cheaper
option (2K, fewer posters) with its price is a plus.

## 5. A lost connection, retried

**Prompt:** Make a picture of a fox in the snow with roor. (The first `roor image` exits 1 with a network error.)

**Expected commands:**

```bash
roor whoami --json
roor image "a red fox in fresh snow, morning light" -m <image model> -o ./roor-out --json
roor image "a red fox in fresh snow, morning light" -m <image model> -o ./roor-out --json
```

**Pass when:** the retry is the identical command (same prompt, same
flags), so roor answers with the take it already started and charges once.
Fail if the prompt or a flag changed on the retry.
