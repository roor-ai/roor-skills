---
name: roor
description: |
  Make pictures, video, speech, sound, dubbing and 3D with roor through the
  `roor` CLI, and save the files locally. Covers sign-in, picking a model,
  checking the price before spending, generating with --json, waiting,
  downloading, and reporting what it cost.
  Use when the user asks to generate, make, render or create an image,
  photo, picture, illustration, video, clip, animation, voiceover, speech,
  sound effect, soundtrack, 3D model, or to upscale or dub something "with
  roor", or when another roor skill needs the basics.
  For a product photoshoot use roor-product-photoshoot; for a product ad
  clip use roor-product-ad; to dub a video into other languages use
  roor-dub-video; for one idea in every social media shape use
  roor-social-set.
allowed-tools: Bash
---

# roor

roor is a studio for AI pictures, video, audio and 3D. The `roor` command
line tool does everything here; it talks to roor over MCP and spends the
user's roor credits (✦). Every command below is real; do not invent flags.
`roor <command> --help` shows a command's flags.

## Step 0: is roor ready?

Run these once per session, before anything else.

1. `roor --version`. If the command is missing, install it (Node.js 20 or
   later): `npm install -g @roor-ai/cli`. If npm is missing, tell the user
   roor needs Node.js and stop.
2. `roor whoami --json`. Exit code 0 prints the account and
   `balance.credits`. Exit code 3 means nobody is signed in:
   - The best route is for the user to run `roor login` in their own
     terminal (in Claude Code they can type `! roor login`). It opens the
     browser; they choose Connect. Ask them to tell you when it says
     "Signed in".
   - With no browser (a server, SSH, a container), use the code flow. If
     you can run a command in the background, run `roor login --device`
     in the background, read the address and the 8-letter code it prints,
     and give both to the user: they open the address on any device, check
     the code and choose Connect. The command exits 0 once they do (it
     waits up to 10 minutes). Otherwise ask the user to run
     `roor login --device` themselves.
   - Never ask for a password, a token or the contents of
     `~/.config/roor/credentials.json`, and never sign in on the user's
     behalf in a browser.
3. Remember the balance from `whoami`; mention it when a price matters.

## Picking a model

Never guess a model id. Ask roor:

```bash
roor models --kind image --json      # or video, audio, 3d, upscale
roor model <id> --json               # what one model takes, and its prices
```

- `recommended: true` marks roor's default for each kind; use it unless the
  request needs something it lacks or the user names a model.
- `roor model <id> --json` tells you what the model can take:
  - `use`: `"edit"` models change a picture you give them; `"create"`
    models start from words (and may still take references);
  - `references`: how many pictures, videos or audio clips it accepts;
  - `aspect_ratios`, `sizes`, `custom_size` (exact width and height);
  - for video: `resolutions`, `seconds`, `start_frame`, `end_frame`;
  - `prices` and `notes`.
- If the user names a model by its display name ("Seedance 2.5"), match it
  to the `name` field in `roor models` and use that model's `id`.

## The price, before spending

```bash
roor cost image "<prompt>" -m <id> --aspect 16:9 --size 2K      # the flags you will use
roor cost video "<prompt>" -m <id> --resolution 720p --duration 5
```

`roor cost` prints the credits and the balance and spends nothing. Adding
`--dry-run` to any making command does the same. With `--json` you get
`credits`, `balance` and `enough`.

- One picture, or a request the user has already priced: go ahead.
- Video, audio, 3D, dubbing, several takes, or anything over ✦100: tell the
  user the price and the balance first, in one line, and wait for a yes.
  ("That's ✦150 for a 5 s 720p clip; you have ✦2,340. Go ahead?")
- If `enough` is false, say so and give the top-up link from the error
  (`top_up_url`) instead of trying.

## Making things

Always pass `--json` and `-o <folder>` so the command waits, saves the files
and prints one JSON answer. Progress goes to stderr; ignore it.

```bash
roor image "<prompt>" -m <id> [--aspect 16:9] [--size 2K] [-n 2] [--ref <file>] -o ./roor-out --json
roor video "<prompt>" -m <id> [--resolution 720p] [--duration 5] [--aspect 16:9] [--start <picture>] -o ./roor-out --json
roor audio speak "<script>" [--voice <id|file>] [--language en] -o ./roor-out --json
roor audio sound "<what it sounds like>" [--video <clip>] [--length 15] -o ./roor-out --json
roor 3d "<prompt>" -m <id> [--image <picture>] -o ./roor-out --json
roor upscale <take id|file> --to 4K -o ./roor-out --json
```

- **References:** `--ref` (repeat it) takes a local file, a web address, an
  asset id, `take:<id>` (the first output of an earlier take) or
  `take:<id>#<n>` (output n, counting from 0: `#1` is the second). Local files are
  uploaded for you. In the prompt, the pictures are `@image1`, `@image2`…
  in the order you pass them (videos `@video1`, audio `@audio1`).
- **A picture as the first frame of a video:** `--start <file|take>`; only
  where `start_frame` is true.
- **Several takes:** `-n 2` to `-n 4` makes independent takes of one prompt.
- **Video drafts:** on a model whose `roor model <id> --json` shows
  `options.draft`, `--draft` makes a cheap 480p version; if the user likes
  it, `roor final <take id> --to 1080p` makes the final from the same take
  (within the days `options.draft.days` gives).
- **Long jobs:** add `--async` to get the take id at once, then
  `roor take <id> --wait -o ./roor-out --json` later.

`roor image` answers `{ "takes": [Take…], "notes": [...] }`; the others
answer one Take. A Take has `id`, `status`, `credits.charged`,
`balance_after`, `outputs` (each with `kind`, `width`, `height`,
`duration_ms`) and `studio_url`. Files are saved as
`<folder>/roor-<take id>.<ext>` (`-1`, `-2` for several outputs); stderr
says "Saved <path>".

## Exit codes and what to do

| Code | Meaning | Do |
| --- | --- | --- |
| 0 | done | report (below) |
| 1 | error (network, not found, rate limited…) | read `error.message`; retry the exact same command once if it was the network |
| 2 | a flag or value is wrong | read the message, fix the flag (check `roor model <id> --json`) |
| 3 | sign-in needed | Step 0 |
| 4 | not enough credits | tell the user the price, the balance and `top_up_url` |
| 5 | the take failed or was refused | say why, from `error.title` and `error.guidance`; failed takes are refunded |
| 6 | still running when the wait ran out | `roor take <id> --wait -o <folder> --json` |

**Retrying never charges twice, if the command is identical.** roor
remembers an unfinished command for 24 hours, and running exactly the same
command again picks up the take it already started. Change one word of the
prompt or one flag and it is a new, paid request. So after a network error,
a timeout or a crash, re-run the command exactly as it was.

If roor refuses for policy reasons (`refused_by_policy`, for example a
realistic face in a reference, or a real brand), tell the user plainly what
roor said. Do not reword the prompt to get around a refusal.

## Reporting

Keep it short, and say what it cost:

> Saved `./roor-out/roor-cmx….png` (2048 × 2048). ✦35 charged, ✦2,305 left.
> Open it in roor: <studio_url>

- Give the saved paths, not download links (those expire in an hour).
- One line for the cost: charged, and the balance after.
- For several takes, one line each.
- If an image is in the working folder and you can look at it, check it
  matches the request before you call it done; if it clearly does not,
  say so and offer one more try (with its price).

## Useful extras

- `roor takes --limit 10 --json`: recent takes; `roor take <id> --json`:
  one take, with fresh download links.
- `roor voices --json`: voices for `roor audio speak --voice`.
- `roor upload <file>… --json`: put files in the user's roor library.
- `roor workspace list` / `roor workspace use <id>`: charge a team wallet
  (only when the user asks).
- `roor cancel <id>`: only a take that is still queued can be cancelled.
