# 🪨 Stone Hard Rebuke

**Scope lock for AI agents.** Stops models from drifting off-topic, stuffing answers with things nobody asked for, and inventing context — and corrects them automatically when they do.

> [🇧🇷 Leia em português](README.pt-BR.md)

## The problem

You ask for X. The model gives you X, plus Y "related" tips, a Z you never mentioned, a changed format and a "want me to also…?" at the end. Telling it once doesn't stick: three messages later it drifts again.

## How it fixes it

Rules in a prompt fade as the conversation grows. This plugin **re-injects the rules on every single message**, so they never fall out of focus:

| Layer | What it does |
|---|---|
| **SessionStart hook** | Loads the full scope-lock rules once per session (and again after `/clear` or compaction). |
| **UserPromptSubmit hook** | Adds a one-line scope reminder to **every** message you send. |
| **Any language** | No keyword lists: the model itself recognizes "you drifted" in whatever language the user speaks and applies the correction protocol. |
| **Skill** | The complete rule set: anchor → scope rules → pre-send check → correction protocol. |
| **`/stone` command** | Manual hammer: strips everything you didn't ask for from the last answer and redelivers it. |
| **Universal files** | Same rules for any other tool: ChatGPT, Gemini, Cursor, Codex, custom agents. |

## Install (Claude Code)

```
/plugin marketplace add thiagoalcr/Stone-Hard-Rebuke
/plugin install stone-hard-rebuke@stone-hard-rebuke
```

Restart Claude Code after installing. The hooks run with `node`, so Node.js 18 or newer must be on your PATH (the native Claude Code installer does not ship it). No other dependencies.

To try it without installing, clone the repo and run `claude --plugin-dir ./stone-hard-rebuke`.

### Usage

Nothing to do — it runs on every message. When a reply drifts anyway:

```
/stone
/stone the part about pricing was not requested
```

If another plugin also has a `/stone` command, use the full name `/stone-hard-rebuke:stone`.

## Use with any other AI

- **ChatGPT, Gemini, Claude.ai, custom agents, API calls** → paste [`universal/SYSTEM_PROMPT.md`](universal/SYSTEM_PROMPT.md) into the system prompt / custom instructions.
- **Codex, Cursor, Jules, Amp and coding agents** → copy [`universal/AGENTS.md`](universal/AGENTS.md) to the root of your repo (or into `CLAUDE.md`).

For the strongest effect outside Claude Code, put the rules in the **system prompt** of the agent, not in a chat message.

## Repository layout

```
.claude-plugin/
  plugin.json          plugin manifest
  marketplace.json     lets people install straight from this repo
skills/stone-hard-rebuke/SKILL.md
hooks/
  hooks.json           SessionStart + UserPromptSubmit
  scope-guard.js       zero-dependency hook script
commands/stone.md      /stone
universal/
  SYSTEM_PROMPT.md     for any AI tool
  AGENTS.md            for coding agents
tests/scope-guard.test.js
```

## Development

```
node tests/scope-guard.test.js
```

The test also enforces the token budget, so the rules can't silently grow.

## Token cost

Kept deliberately small (rough estimate, 1 token ≈ 4 characters):

- ~30 tokens added per message
- ~135 tokens once per session, plus ~80 for the skill and `/stone` entries in the menu
- Skill and command bodies (~150–210 tokens): only loaded when invoked

## Tested

Checked on Claude Code 2.1.353: the plugin and marketplace manifests pass `claude plugin validate`, the plugin installs from its marketplace, both hooks fire and return their context (including with prompts in Portuguese, Japanese and Russian), and the skill and `/stone` command register.

## Honest limits

This makes drift much rarer and corrections immediate, but no prompt or plugin can guarantee a model will never err. The hooks never block your message: if anything fails, your prompt goes through untouched.

## License

MIT
