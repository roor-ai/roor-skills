# roor skills

Agent skills that let Claude Code, Codex, Cursor and other coding agents
make pictures, video, speech, sound, dubbing and 3D with
[roor](https://roor.ai). The agent uses the
[roor CLI](https://github.com/roor-ai/roor-cli). It checks the price
before it spends your credits, saves the files next to your work, and
tells you what each take cost.

```bash
npx skills add roor-ai/roor-skills
```

Then ask your agent: *"Make a product photo of a steel water bottle with
roor."*

## The skills

| Skill | What it does |
| --- | --- |
| [`roor`](skills/roor/SKILL.md) | The core: install and sign in to the CLI, pick a model, price the request, generate, wait, save, report the cost. Pictures, video, speech, sound, 3D, upscaling. |
| [`roor-product-photoshoot`](skills/roor-product-photoshoot/SKILL.md) | A product shot, or a photoshoot (packshot, lifestyle, detail, banner) that keeps your real product exactly as it is. |
| [`roor-product-ad`](skills/roor-product-ad/SKILL.md) | A 5 to 10 second product ad from a product photo: one camera move, a cheap draft first, then the final; optional voiceover. |
| [`roor-dub-video`](skills/roor-dub-video/SKILL.md) | A video dubbed into other languages, priced per language first, with brand names kept as they are. |
| [`roor-social-set`](skills/roor-social-set/SKILL.md) | One idea in every social shape (4:5, 9:16, 16:9, 1:1) in one consistent style, plus an optional vertical clip. |

## Install

Full steps in [INSTALL.md](INSTALL.md). In short:

1. **The roor CLI** (Node.js 20 or later):
   `npm install -g @roor-ai/cli`, then `roor login` (on a machine without
   a browser: `roor login --device`).
2. **The skills**, either way:
   - any agent: `npx skills add roor-ai/roor-skills` (the `skills` CLI
     needs Node.js 22.20 or later);
   - Claude Code as a plugin: `/plugin marketplace add roor-ai/roor-skills`,
     then `/plugin install roor@roor`.

Using an agent to set it up? Point it at
[INSTALL_FOR_AGENTS.md](INSTALL_FOR_AGENTS.md): it installs the CLI, signs
in and adds the skills in one pass.

## How it spends

Every take is paid with your roor credits (✦), from your own wallet or a
workspace you choose.

- The skills price anything bigger than one picture with `roor cost` and
  ask you first.
- Running exactly the same command again after a crash or a lost
  connection never charges twice.
- A take that fails is refunded.

## Evals

[`evals/`](evals/) has five prompts per skill with the commands a good run
should produce. Use them to check a change to a skill.

## Licence

MIT. See [LICENSE](LICENSE).
