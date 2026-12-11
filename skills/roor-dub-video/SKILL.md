---
name: roor-dub-video
description: |
  Dub a video into other languages with roor: the speech is translated and
  re-voiced, and the dubbed video (or just the new audio track) is saved
  for each language. Prices every language before spending, keeps brand
  names untranslated with a glossary, and can take the user's own
  subtitles as the script.
  Use when the user asks to dub, translate, localise or voice a video in
  another language, or wants versions of a video for other countries or
  markets.
  Not for: writing a new voiceover from a script (roor, audio speak),
  making a new video (roor-product-ad or roor).
allowed-tools: Bash
---

# roor dub a video

Dubs a video with `roor audio dub`. Read the `roor` skill for sign-in,
prices, exit codes and reporting.

## Step 0

Do the `roor` skill's Step 0. Dubbing is charged by the minute of video,
for **each** language, so it is never small: always price it and get a yes.

## 1. Check the video and the model

```bash
roor models --kind audio --json
roor model <id> --json
```

Use the audio model whose `audio.tasks` includes `dub` (the `recommended`
one if it does). From its `audio` block:

- `dub_languages`: the languages it can dub into (codes such as `es-MX`,
  `es-ES`, `pt-BR`, `fr`, `de`, `hi`, `ja`). Map what the user says to a
  code: "Spanish" is ambiguous, so ask "Spain or Latin America?" only if it
  matters to them; otherwise use `es-MX` for the Americas and `es-ES` for
  Europe, and say which.
- `video.min_seconds` / `video.max_seconds`: the length it accepts. If the
  video is longer, say so; offer to dub the first part if the user cuts it.
- `notes`: read them; roor lists limits there, such as which spoken
  languages it can translate from. Today that is **English and Chinese**:
  a video spoken in another language cannot be dubbed yet. Say so plainly.

The video can be a local file (MP4 or MOV; it is uploaded), a web address,
or a roor take (`take:<id>`). If `ffprobe` is installed, check its length
first: `ffprobe -v error -show_entries format=duration -of csv=p=0 <file>`.

## 2. Price every language

```bash
roor cost audio dub ./video.mp4 --to es-MX
```

The price depends on the video's length, not the language, so one check
gives the price of each language: multiply by the number of languages and
ask once. "Dubbing 48 s into Spanish (Mexico) and German is ✦420 each,
✦840 in all; you have ✦2,300. Go ahead?"

## 3. Brand names and the script

- **Glossary:** names that must not be translated, or must be translated a
  set way, go in `--glossary` (repeat it): `--glossary "roor=roor"`
  keeps a word as is; `--glossary "Steel Flask=Botella de Acero"` fixes a
  translation. Ask for product and brand names if the video mentions any.
- **The user's own subtitles:** if they have an SRT file of what is said,
  pass `--srt ./video.srt`; it makes the translation follow their wording
  and timing.

## 4. Dub

One language per command, one after another:

```bash
roor audio dub ./video.mp4 --to es-MX --return-video --glossary "roor=roor" -o ./roor-dub/es-MX --json
roor audio dub ./video.mp4 --to de --return-video --glossary "roor=roor" -o ./roor-dub/de --json
```

- `--return-video` gives back the video with the new voice. Without it you
  get the audio track only (for an editor who will mix it).
- Dubbing a long video can take ten minutes or more. For more than one
  language, add `--async` to each command so they run side by side, note
  each take id, then `roor take <id> --wait -o ./roor-dub/<lang> --json`
  for each in turn.
- If a command times out (exit 6), the dub is still running: wait on its
  take id; do not start it again with different flags (that would be a new
  charge; the identical command is free to repeat).

## 5. Report

One line per language, then the total:

> Spanish (Mexico): `./roor-dub/es-MX/roor-cmx….mp4`
> German: `./roor-dub/de/roor-cmy….mp4`
> ✦840 charged in all, ✦1,460 left.

Suggest the user watches the first and last few seconds of each: names,
numbers and lip timing are where dubbing goes wrong.
