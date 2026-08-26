# Role -> Agent Mapping

Recommended `agentType`, model, and reasoning effort for each workflow role when running with the `Agent`/`Task` tool or Workflow `agent()`. `agentType` values resolve from the same registry the `Agent` tool uses, so only names that exist there are valid (e.g. `Explore`, `Plan`, `general-purpose`).

Model policy (fixed): the planners, red-team reviewers, integrator, work-package author, drafter, and final auditor run on **Opus**; the work-package reviewer, validator, and verifier run on **Sonnet**; **Haiku is never used**. The orchestrator runs as the session model. Effort still varies per role; the model assignment does not. (The drafter runs on Opus — unlike a code implementer executing a fully specified diff, prose drafting is where document quality is actually made.)

| Role | Prompt | `agentType` | Model | Effort | Independence rule |
| --- | --- | --- | --- | --- | --- |
| Orchestrator | (main loop) | n/a | session model | n/a | Owns the workflow, gates, and user approval |
| Planner A/B/C | `01_planner.md` | `Explore` (read-only) | Opus | medium | Blind to other planners; one lens each; spawn as siblings |
| Red-Team 1/2/3 | `02_red_team_{evidence,structure,reader}.md` | `Explore` | Opus | medium-high | See all plans, not peer reviews; one lens each |
| Integrator | `03_integrator.md` | `Plan` | Opus | high | Sees plans + red-team; adjudicates, never averages |
| Work Package Author | `04_work_package_author.md` | `Plan` | Opus | medium | Sees integrated plan only |
| Work Package Reviewer | `05_work_package_reviewer.md` | `Plan` | Sonnet | medium-high | Independent of the author |
| Drafter | `06_drafter.md` | `general-purpose` | Opus | high | One package, one owner; `isolation: 'worktree'` only if parallelizing |
| Validator | `07_validator.md` | `general-purpose` | Sonnet | medium | Independent from the drafter |
| Verifier | `08_verifier.md` | `general-purpose` | Sonnet | medium | Independent from drafter and validator |
| Final Auditor | `09_final_auditor.md` | `general-purpose` | Opus | high | Sees all durable artifacts |

## Notes

- **Read-only roles** (planners, red-team) use `Explore` so they inspect source materials without mutating them. They must still cite `Observed` evidence from the documents they read.
- **Architect roles** (integrator, work-package author/reviewer) use `Plan` — they reason over artifacts and produce structured plans, not drafts.
- **Mutating roles** (drafter) use `general-purpose` with full tool access. Single-owner discipline means one drafter per section; reach for `isolation: 'worktree'` only when two packages genuinely must draft at once.
- **Every prompt shares one structure** — Lens, Objective, Requirements, Anti-Patterns, plus Inputs, Output Contract, and Handoff — so a role's boundaries are explicit in its own prompt rather than implied by the orchestrator.
- **Effort is the lever for rigor; model is fixed by policy.** `expedited` can drop planners/red-team to one each and lower effort; `high` raises effort on the integrator, adds a second work-package reviewer with a different lens, and adds remediation loops. Across all profiles the model assignment holds: Opus for the planners, red-team, integrator, work-package author, drafter, and final auditor; Sonnet for the work-package reviewer, validator, and verifier; never Haiku.
