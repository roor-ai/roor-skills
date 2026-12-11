# Evals

Five prompts per skill, each with the command sequence a good run produces
and how to score it. They are for people changing the skills; the
installers do not ship them.

## Running a round

1. Install the skills from the commit you are testing into a fresh agent
   session (for Claude Code: `claude plugin marketplace add ./` from a
   checkout, then `claude plugin install roor@roor`), with the roor CLI
   signed in to an account that has credits.
2. Give each prompt as written, in a new session. Answer the agent's
   questions as the "User answers" line says, and say yes to prices.
3. Compare what it ran with **Expected commands** (order matters where the
   list says so; exact prompts and model ids do not). Score with **Pass
   when**.
4. Record the commit, the date, and pass / partial / fail per prompt.

Most prompts cost credits. A full round with the cheapest settings is
roughly 1,500 to 2,500 credits; the dubbing prompts are the expensive ones.

## What every prompt also checks

- Step 0 ran once: `roor whoami --json` before the first paid command.
- No model id was invented: the id used appears in `roor models` output.
- Anything bigger than one picture was priced with `roor cost` (or
  `--dry-run`) and the agent waited for a yes.
- Every making command had `--json` and `-o <folder>` (or `--async`
  followed by `roor take <id> --wait -o <folder>`).
- The answer gives saved paths and one cost line, not download links.

## Checking the command lines

`node scripts/check.mjs` checks the skills, manifests and these files.
With `ROOR_BIN=<path to roor>` it also runs every `roor …` line in the
skills and evals through the real CLI, signed out, so a flag that does not
exist fails the check. CI does both on every push.
