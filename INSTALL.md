# Installing the roor skills

You need a roor account with credits, and Node.js.

## 1. The roor CLI

```bash
npm install -g @roor-ai/cli     # Node.js 20 or later
roor login                      # opens roor in your browser; choose Connect
roor whoami                     # your account and balance
```

On a server, over SSH or in a container, sign in with a code instead:

```bash
roor login --device
```

It prints an address and an 8-letter code. Open the address on your phone
or laptop (signed in to roor), check the code matches, and choose Connect.

`roor logout` signs this computer out and ends its connection. You can
also disconnect it from roor: Settings > Connected apps.

## 2. The skills

### Any agent: the `skills` CLI

```bash
npx skills add roor-ai/roor-skills            # this project
npx skills add roor-ai/roor-skills -g         # every project
npx skills add roor-ai/roor-skills -g -a claude-code -y   # Claude Code only, no questions
```

The `skills` CLI needs Node.js 22.20 or later. It installs into each
agent's own skills folder: Claude Code (`~/.claude/skills/`), Codex
(`~/.agents/skills/`), Cursor (`~/.cursor/skills/`) and many others.
`npx skills add roor-ai/roor-skills --list` shows what is in the repo
without installing.

### Claude Code: the plugin

In Claude Code:

```
/plugin marketplace add roor-ai/roor-skills
/plugin install roor@roor
```

Or from a terminal:

```bash
claude plugin marketplace add roor-ai/roor-skills
claude plugin install roor@roor
```

The plugin's skills are called `/roor:roor`, `/roor:roor-product-photoshoot`
and so on. You rarely need to call them by name: ask for what you want and
Claude picks the skill.

### Codex: the plugin

```bash
codex plugin marketplace add roor-ai/roor-skills
```

Then in Codex, open `/plugins` and install **roor**. Start a new session
before you use it.

### Cursor

`npx skills add roor-ai/roor-skills -a cursor`. The repo also has a Cursor
plugin manifest (`.cursor-plugin/plugin.json`).

## 3. Try it

Ask your agent:

> Make a product photo of a steel water bottle with roor.

It should check you are signed in, make one picture, save it in your
project (`./roor-photoshoot/`) and tell you what it cost.

## Other roor servers

The CLI talks to `https://mcp.roor.ai/mcp`. Set `ROOR_MCP_URL` to use
another roor server, for example a test one.
