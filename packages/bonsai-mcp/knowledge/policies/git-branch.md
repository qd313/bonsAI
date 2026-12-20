---
id: git-branch
title: Git and remote branches
tags: [git, alwaysApply]
alwaysApply: true
description: Branch policy, push rules, and Bugbot guidance
---

## Git & remote branches

- NEVER run `git push`, `git push -u`, or `gh` commands that publish branches/commits unless the user explicitly asks to push in the current message.
- Investigation and bugfix work stays on the branch you were given (or a branch of your own copy of the repo) until the user approves push. NEVER create or push branches under `cursor/`.
- Prefer local commits; open a PR only when the user requests it.
- Release tags (`git push origin vX.Y.Z`) are allowed only when the user explicitly requests a release push (see `docs/development.md`, "Release (plugin zip)").
- On Claude Code the hook `.claude/hooks/no-push.py` refuses any `git push` unless `BONSAI_ALLOW_PUSH=1` is set for the session; other tools follow the same rule by hand.
