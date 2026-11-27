# Agent teamwork by default

A DeepSeek Harness bundle that turns **Agent teamwork** on for every new root
Session. It ships one id-targeted configuration override and no code: the
Harness already owns the switch, and its `agent-team` plugin exposes exactly
the deployment default this bundle sets.

## Install

The package is published as **`@xiaozou-wine/agent-team-default-on`**.

From the Web GUI: **Plugins → Add plugin**, enter
`@xiaozou-wine/agent-team-default-on`, then enable the bundle.

From a terminal:

```bash
dsh plugin --profile web add @xiaozou-wine/agent-team-default-on
```

The bundle adds its own row and needs no further configuration. Turn it off
with the plugin switch, or remove it from the same page. Toggling the bundle
off restores the stock behavior (new Sessions start with teamwork off) without
touching Sessions that already saved a selection.

## What you see

- A brand-new root conversation opens with **Enable agent teamwork** already
  on in the model and reasoning menu. The shared task board and the team
  coordination instructions are available from the first step, and
  `team_task_*` tools are declared to the model.
- The switch works exactly as before: turning it off in a conversation asks
  for confirmation after the first model request, keeps existing tasks, and
  affects only that root Session's tree. Turning it back on is one click.
- Child conversations, resumed Sessions, and Sessions that already recorded a
  choice are untouched. A resume keeps its saved mode, so a Session you left
  switched on stays on and one you switched off stays off.
- The bundle changes no prompt text, no tool schema, and no event: it only
  supplies the value that the `agent-team` plugin writes into a new Session
  before its first step. Token use grows only when a turn actually uses shared
  tasks or coordination.

## How it works

`@deepseek-ai/dsh-base` mounts the `agent-team` row like this:

```yaml
- id: agent-team
  name: '@deepseek-ai/dsh-agent-team'
  config:
    maxTasks: 256
```

`@deepseek-ai/dsh-agent-team` reads `defaultEnabled` (default `false`) and,
when it is true, enables team mode on `agent/created` for a root Session that
has no saved selection yet, before its first step. This bundle is one later
bundle layer:

```yaml
- id: agent-team
  name: '@deepseek-ai/dsh-agent-team'
  config:
    defaultEnabled: true
    maxTasks: 256
```

Profile layers compose as bundles, then the profile's `cordis.patch.yml`, then
the home patch and any `--patch` overlay. A later layer can override this
bundle the usual way, and the whole `config` is replaced rather than merged,
which is why `maxTasks` is restated. To keep the stock default while the
bundle stays installed, add an override above it:

```yaml
- id: agent-team
  name: '@deepseek-ai/dsh-agent-team'
  config:
    defaultEnabled: false
    maxTasks: 256
```

## Limits

- Needs DeepSeek Harness `0.2.2-rc.5` or newer, the first release this bundle
  was verified against. Older releases reject the `defaultEnabled` key; the
  `engines.dsh` entry makes the plugin manager refuse the install there.
- The default applies to new root Sessions, not to the running composition's
  past Sessions. Opening a resumed Session keeps whatever it saved.
- It does not install the team tools or the team service: those come from
  `@deepseek-ai/dsh-base` and `@deepseek-ai/dsh-tool-agent-team`, which every
  base-backed profile mounts.
- Turning the bundle off in the Plugins page only stops future defaults; a
  Session that already recorded `team/mode` keeps it until you switch it off
  in that conversation.
- The switch is a root-Session control; a subagent cannot change or inherit it
  independently. Nothing is sent over the network.

## Development

```sh
node --test
```

checks the patch shape and the manifest that the plugin manager reads. To
review the composed tree on a running machine:

```sh
dsh --profile desktop --dump-config
```

and look for the `agent-team` row carrying `defaultEnabled: true`.

## License

MIT
