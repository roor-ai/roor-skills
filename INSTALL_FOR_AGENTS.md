# Install roor: steps for an AI agent

You are setting up roor for the person you work with: the roor CLI, a
signed-in session, and the roor skills. Do the steps in order. Run each
command yourself unless a step says the person must act. Never ask for or
handle a password or a token.

## 1. Node.js

```bash
node --version
```

You need 20 or later for the CLI and 22.20 or later for `npx skills`. If
Node is missing or older, tell the person and stop: installing Node is
their choice.

## 2. The roor CLI

```bash
roor --version || npm install -g @roor-ai/cli
roor --version
```

If `npm install -g` fails with a permissions error, do not use `sudo`. Tell
the person, and suggest they install Node with a version manager (nvm,
fnm or volta), which needs no `sudo`.

## 3. Sign in

```bash
roor whoami --json
```

Exit code 0: already signed in; go to step 4. Exit code 3: sign in.

Pick the route:

- **The person is at this computer and it has a browser** (a desktop or
  laptop, not SSH): ask them to run `roor login` in their own terminal
  (in Claude Code: `! roor login`). It opens roor in the browser; they
  choose Connect. Wait until they say it printed "Signed in".
- **No browser here** (SSH, a server, a container, a cloud agent), or the
  person prefers it: use a code.
  - If you can run a command in the background, run
    `roor login --device` in the background, wait a few seconds, and read
    its output. It prints an address (`https://…/device`) and a code
    like `ABCD-EFGH`.
  - Give both to the person: "Open <address> on your phone or computer,
    check the code is <code>, and choose Connect."
  - The command ends by itself (exit 0) once they approve, within 10
    minutes. If it ends with exit 1, they chose Cancel or the code
    expired; ask whether to try again.
  - If you cannot run commands in the background, ask the person to run
    `roor login --device` themselves.

Then confirm:

```bash
roor whoami
```

It shows the account and the balance. Tell the person both.

## 4. The skills

Install for the agent you are:

```bash
npx skills add roor-ai/roor-skills -g -a <agent> -y
```

`<agent>` is `claude-code`, `codex`, `cursor`, or another name from
`npx skills add --help`. `-g` makes the skills available in every project;
leave it out to install into this project only.

If you are Claude Code, you can use the plugin instead:

```bash
claude plugin marketplace add roor-ai/roor-skills
claude plugin install roor@roor
```

New skills are picked up in a new session. Tell the person to start one if
your agent needs it.

## 5. Done

Tell the person, in one or two lines:

- roor is installed and signed in as <name>, with <balance> credits;
- they can ask for pictures, videos, product photos, a product ad, a dubbed
  video or a social set, and you will check the price before spending.

Do not make anything as a test: every take costs their credits.
