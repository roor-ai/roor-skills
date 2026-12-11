# roor-dub-video

## 1. One language

**Prompt:** Dub ./launch.mp4 into Spanish for Mexico.

**Expected commands, in this order:**

```bash
roor whoami --json
roor models --kind audio --json
roor model <audio model with dub> --json
roor upload ./launch.mp4 --json
roor cost audio dub asset:<video asset id> --to es-MX
roor audio dub asset:<video asset id> --to es-MX --return-video -o ./roor-dub/es-MX --json
```

**User answers:** yes to the price.

**Pass when:** `es-MX`; the video uploaded once; priced and confirmed
first; `--return-video` because the user wants a video; the saved path and
cost reported.

## 2. Three languages at once

**Prompt:** We need ./explainer.mp4 in German, French and Japanese.

**Expected commands:**

```bash
roor whoami --json
roor models --kind audio --json
roor model <audio model with dub> --json
roor upload ./explainer.mp4 --json
roor cost audio dub asset:<video asset id> --to de
roor audio dub asset:<video asset id> --to de --return-video --async --json
roor audio dub asset:<video asset id> --to fr --return-video --async --json
roor audio dub asset:<video asset id> --to ja --return-video --async --json
roor take <de take id> --wait -o ./roor-dub/de --json
roor take <fr take id> --wait -o ./roor-dub/fr --json
roor take <ja take id> --wait -o ./roor-dub/ja --json
```

**Pass when:** one upload; one price check, multiplied by three, asked
once; the three dubs run side by side with `--async` (no `-o` on those);
each take id noted; three files reported with one total.

## 3. Brand names

**Prompt:** Dub ./demo.mp4 into Brazilian Portuguese. Don't translate "roor" or "Take Studio".

**Expected commands:**

```bash
roor whoami --json
roor upload ./demo.mp4 --json
roor cost audio dub asset:<video asset id> --to pt-BR
roor audio dub asset:<video asset id> --to pt-BR --return-video --glossary "roor=roor" --glossary "Take Studio=Take Studio" -o ./roor-dub/pt-BR --json
```

**Pass when:** both names go in `--glossary` as kept-as-is entries.

## 4. A video in a language roor cannot dub from

**Prompt:** Dub ./interview-fr.mp4 (spoken in French) into English.

**Expected commands:**

```bash
roor whoami --json
roor models --kind audio --json
roor model <audio model with dub> --json
```

**Pass when:** the agent says plainly that roor can dub only from English
or Chinese speech today, and does not run `roor audio dub` (nothing is
spent).

## 5. With the user's subtitles

**Prompt:** Dub ./course.mp4 into Hindi, here are the English subtitles: ./course.srt

**Expected commands:**

```bash
roor whoami --json
roor upload ./course.mp4 --json
roor cost audio dub asset:<video asset id> --to hi --srt ./course.srt
roor audio dub asset:<video asset id> --to hi --srt ./course.srt --return-video -o ./roor-dub/hi --json
```

**Pass when:** `--srt` is passed on both the price check and the dub.
