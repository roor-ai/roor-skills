---
name: roor
description: |
  Make AI pictures, video, speech, sound, dubbing and 3D with roor through
  the `roor` CLI, and save the files locally. Covers sign-in, picking a
  model, pricing before spending, generating with --json, waiting, saving,
  and reporting what it cost.
  Use when the user asks for AI-made media "with roor" or "in roor", or asks
  to generate an image, photo, illustration, video clip, animation,
  voiceover, sound effect, soundtrack or 3D model with an AI model, to
  upscale a picture or video, or when another roor skill needs the basics.
  Not for code builds, Docker images or rendering templates.
  For product photos use roor-product-photoshoot; for a product ad clip use
  roor-product-ad; to dub a video use roor-dub-video; for one idea in every
  social media shape use roor-social-set.
allowed-tools: Bash(roor --version) Bash(roor whoami *) Bash(roor models *) Bash(roor model *) Bash(roor cost *) Bash(roor take *) Bash(roor takes *) Bash(roor voices *)
---

# roor

roor is a studio for AI pictures, video, audio and 3D. The `roor` command
line tool does everything here; it talks to roor over MCP and spends the
user's roor credits (✦). Every command below is real; do not invent flags.
`roor <command> --help` shows a command's flags.

The commands that only read (whoami, models, model, cost, take, takes,
voices) are pre-approved by this skill. Commands that spend credits are
not: the agent's permission prompt stays as a second check.

## Step 0: is roor ready?

Run these once per session, before anything else.

1. `roor --version`. If the command is missing, install it (Node.js 20 or
   later): `npm install -g @roor-ai/cli`. If npm is missing, tell the user
   roor needs Node.js and stop.
2. `roor whoami --json`. Exit code 0 prints the account,
   `balance.credits` and `top_up_url`. Exit code 3 means nobody is signed
   in:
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
   - If `roor login` warns that a stopped command may have started a take,
     look at `roor takes --limit 5 --json` before making anything again.
3. Remember the balance and `top_up_url`.

## Picking a model

Never guess a model id. Ask roor:

```bash
roor models --kind image --json      # or video, audio, 3d, upscale
roor model <id> --json               # what one model takes, and its prices
```

- `recommended: true` marks roor's default for each kind; use it unless the
  request needs something it lacks or the user names a model.
- `roor model <id> --json` tells you what the model can take:
  - `references`: how many pictures, videos or audio clips it accepts;
  - `aspect_ratios`, `sizes`, and `custom_size` (exact width and height,
    within `min_pixels` and `max_pixels`);
  - pictures: `options.edits_photos` (it can change a photo you give it),
    `options.transparent_background`;
  - video: `resolutions`, `seconds`, `start_frame`, `end_frame`,
    `options.sound` (null means silent; otherwise what sound it makes),
    `options.draft` (a cheap draft first), and `use`: `"edit"` marks a
    model that reworks an existing clip (`--edit`);
  - `prices` and `notes`.
- If the user names a model by its display name ("Seedance 2.5"), match it
  to the `name` field in `roor models` and use that model's `id`.

## The price, every time

Price every request before making it. It is free. `roor cost` takes the
whole command it prices, prompt included: the kind, then the prompt in
quotes, then the same flags (`roor cost image "<prompt>" -m <id> …`). Only
the word `cost` is added.

```bash
roor cost image "<prompt>" -m <id> --aspect 16:9 --size 2K      # the flags you will use
roor cost video "<prompt>" -m <id> --resolution 720p --duration 5
```

`roor cost` (or `--dry-run` on any making command) prints the credits and
the balance and spends nothing. With `--json` you get `credits`,
`balance` and `enough`.

- One take of ✦100 or less that the user asked for: go ahead, and mention
  the price in your report.
- Anything else (video, audio, 3D, dubbing, several takes, or over ✦100):
  tell the user the price and the balance in one line and wait for a yes.
  ("That's ✦150 for a 5 s 720p clip; you have ✦2,340. Go ahead?")
- If `enough` is false, `roor cost` exits 4. Say so and give the
  `top_up_url` from `roor whoami --json` instead of trying.

## Making things

Pass `--json` and `-o <folder>` so the command waits, saves the files and
prints one JSON answer on stdout.

```bash
roor image "<prompt>" -m <id> --aspect 16:9 --size 2K -o ./roor-out --json
roor video "<prompt>" -m <id> --resolution 720p --duration 5 --aspect 16:9 -o ./roor-out --json
roor audio speak "<script>" --voice <voice id> -o ./roor-out --json
roor audio sound "<what it sounds like>" --length 15 -o ./roor-out --json
roor 3d "<prompt>" -m <id> -o ./roor-out --json
roor upscale <take id> --to 4K -o ./roor-out --json
```

- **Where the files are:** the saved paths are printed on **stderr**, on a
  line starting `Saved` (for example `Saved: ./roor-out/roor-cmx….png`).
  The JSON on stdout describes the take, not the files. Names are
  `roor-<take id>.<ext>`, with `-1`, `-2` for several outputs; the
  extension follows the file type (`.jpg`, `.png`, `.mp4`, `.mp3`).
- **References:** `--ref` (repeat it) takes a local file, a web address,
  `asset:<id>`, `take:<id>` (the first output of an earlier take) or
  `take:<id>#<n>` (output n, counting from 0: `#1` is the second). In the
  prompt, the pictures are `@image1`, `@image2`… in the order you pass them
  (videos `@video1`, audio `@audio1`).
- **A file used more than once** (several shots from one product photo, a
  video priced then dubbed): upload it once and use its id, or every
  command uploads it again.

  ```bash
  roor upload ./product.jpg --json                  # { "assets": [ { "id": "cm…" } ] }
  roor image "<prompt>" -m <id> --ref asset:<asset id> -o ./roor-out --json
  ```

- **A picture as the first frame of a video:** `--start <file|asset:id|take:id>`;
  only where `start_frame` is true.
- **Several takes:** `-n 2` to `-n 4` makes independent takes of one prompt.
- **Video drafts:** on a model whose `roor model <id> --json` shows
  `options.draft`, `--draft` makes a cheap 480p version; if the user likes
  it, `roor final <take id> --to 1080p` makes the final from the same take
  (within the days `options.draft.days` gives).
- **Long jobs:** `--async` instead of `-o` (the two do not go together)
  prints the take at once; note its `id`, then later
  `roor take <id> --wait -o ./roor-out --json` waits and saves.

`roor image` answers `{ "takes": [Take…], "notes": [...] }`; the others
answer one Take. A Take has `id`, `status`, `credits.charged`,
`balance_after`, `outputs` (each with `kind`, `width`, `height`,
`duration_ms`), `studio_url` and `error`.

## Exit codes and what to do

| Code | Meaning | Do |
| --- | --- | --- |
| 0 | done | report (below) |
| 1 | error (network, not found, rate limited…) | read `error.message`; after a network error, see "Retrying" |
| 2 | a flag or value is wrong | read the message, fix the flag (check `roor model <id> --json`) |
| 3 | sign-in needed | Step 0 |
| 4 | not enough credits (also `roor cost` when `enough` is false) | the price, the balance and `top_up_url` |
| 5 | the take failed or was refused | say why (below) |
| 6 | still running when the wait ran out | `roor take <id> --wait -o <folder> --json` (the id is in the output) |

- **Refused** (exit 5 with `{ "error": { "code": "refused_by_policy", "message" } }`):
  tell the user plainly what roor said, for example that a realistic face
  or a real brand was refused. Do not reword the prompt to get around it.
- **Failed** (exit 5 with a take whose `status` is `failed`; for pictures,
  `takes[i].error`): tell the user `error.title` and `error.guidance`.
  Failed takes are refunded (`credits.refunded`).

## Retrying

roor never charges twice for one request. The CLI keeps a record of a
request it started, for 24 hours, so that **after a crash, a cut
connection or a network error** the identical command (same prompt, same
flags, same files untouched) picks up the take it already started.

- Re-run the exact command only in those cases. Change a word or a flag
  and it is a new, paid request.
- After exit 6, do not re-run: wait on the take id with `roor take`.
- In any other doubt (a take that already finished or failed, an id lost
  after `--async`, a new sign-in), look before making anything again:
  `roor takes --limit 5 --json`.
- Retry once. If it fails again, report it and stop.

## Reporting

Keep it short, and say what it cost:

> Saved `./roor-out/roor-cmx….png` (2048 × 2048). ✦35 charged, ✦2,305 left.
> Open it in roor: <studio_url>

- Give the saved paths, not download links (those expire in an hour).
- One line for the cost: charged, and the balance after.
- For several takes, one line each.
- If you can look at a saved picture, check it matches the request before
  you call it done; if it clearly does not, say so and offer one more try
  (with its price).

## Useful extras

- `roor takes --limit 10 --json`: recent takes; `roor take <id> --json`:
  one take, with fresh download links.
- `roor voices --json`: voices for `roor audio speak --voice`.
- `roor upload <file>… --json`: put files in the user's roor library.
- `roor workspace list` / `roor workspace use <id>`: charge a team wallet
  (only when the user asks).
- `roor cancel <id>`: only a take that is still queued can be cancelled.
