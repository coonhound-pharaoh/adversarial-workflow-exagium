# Claude Orchestration Guide

How the adversarial-document-workflow roles map onto Claude's real orchestration primitives. Read this when setting up a run or adapting `scripts/adversarial-workflow.mjs`. The role contracts (independence, lenses, gates, evidence) never change; only the substrate does.

## Why the workflow is subagent-native

Adversarial document work only means something when the adversaries cannot see each other. Claude has the primitives to make that literal:

- **The `Agent`/`Task` tool** — spawns a real subagent with its own context window. Multiple `Agent` calls in one message run in parallel, which is exactly what divergent planning and focused red-team review need: genuinely independent contexts that cannot see each other.
- **The Workflow tool** — deterministic JavaScript orchestration with `agent()`, `parallel()`, `pipeline()`, `phase()`, and `log()`. A JSON Schema passed as `{schema}` forces validated structured output with automatic retry. `isolation: 'worktree'` gives a file-mutating agent its own git worktree.
- **`AskUserQuestion` and plan mode** — for the user-approval gates.
- **`TaskCreate`/`TaskUpdate`** — a live stage/gate tracker.

## Three orchestration tiers

| Tier | Substrate | Use when | Independence |
| --- | --- | --- | --- |
| 1 (preferred) | Workflow tool + `scripts/adversarial-workflow.mjs` | `standard`/`high` rigor, multi-role runs | Strongest: separate contexts, barriers between phases |
| 2 | Direct `Agent`/`Task` subagents | You want subagents without a workflow script | Strong: sibling calls in one message stay blind |
| 3 (fallback) | Sequential role passes in one context | Subagents unavailable or disallowed | Weakest: enforced by discipline; disclose and downgrade |

Never drop from a higher tier to a lower one silently. Tell the user, and mark affected artifacts as independence-downgraded.

## Stage -> primitive map

| Stage | Primitive | Notes |
| --- | --- | --- |
| Objective Contract (Gate 1) | Orchestrator + `AskUserQuestion` / plan mode | Collect missing intake fields; get approval before planning |
| Independent Document Plans | `parallel()` of planner `agent()` calls, `agentType: 'Explore'` | Barrier: all planners finish before red-team sees any plan; planners are blind to each other |
| Focused Red-Team Reviews | `parallel()` of red-team `agent()` calls, `agentType: 'Explore'` | Each reviewer gets all plans but not peer reviews; distinct lens per reviewer (evidence, structure, reader) |
| Integrated Plan (Gate 2) | one integrator `agent()`, `agentType: 'Plan'`, then orchestrator approval | Adjudicate evidence; return to orchestrator for user approval |
| Work Package Authoring | one `agent()`, `agentType: 'Plan'` | Stable IDs, no two packages own the same section without sequencing |
| Work Package Review (Gate 3) | one (or two, for `high`) reviewer `agent()` | Block too-broad / unvalidatable packages |
| Single-Owner Drafting (Gate 4) | one drafter `agent()` per package, `agentType: 'general-purpose'`; `isolation: 'worktree'` only if parallelizing | One owner per section; no opportunistic edits outside the package |
| Independent Validation (Gate 5) | one validator `agent()`, independent from the drafter | Check drafted text against acceptance criteria; do not rewrite unless in remediation |
| Traceability Verification (Gate 6) | one verifier `agent()`, independent from drafter and validator | Map objective -> plan -> package -> draft -> validation |
| Final Audit | one auditor `agent()` | Decisive evidence-based outcome |

## Prompt anatomy

Every role prompt in `prompts/` carries the same engineered skeleton:

- **Lens** — the single perspective the role adopts, including what it deliberately ignores (this is what keeps parallel critics from converging on the same generic review).
- **Objective** — the role's mission and its concrete deliverable.
- **Requirements** — numbered, testable behavioral requirements, including evidence discipline and gate criteria.
- **Anti-Patterns** — the explicit failure modes that void the role's output.
- Inputs, Output Contract, Handoff — the packet boundary, the schema/template binding, and the routing.

The orchestrator appends the run-specific context packet (contract, targets, artifacts in scope) below the prompt; together they are the subagent's entire context.

## Structured output

Pass the role's schema from `schemas/` as the `agent()` `schema` argument (Workflow) or instruct an `Agent`/`Task` subagent to return a `StructuredOutput` matching it. The tool layer validates and retries on mismatch, so roles never hand-format JSON. In Tier 3, the role emits JSON conforming to the schema and the orchestrator validates it.

Keep schemas lenient enough to avoid retry loops on a hard synthesis (the integrator is the most likely to need leniency); keep them strict on ID patterns (`WP-[0-9]{3,}`, `EV-[0-9]{3,}`) and enums where correctness depends on them.

## Gates and user approval

A gate that needs the user (Gate 1 contract, Gate 2 integrated plan, and any approval-sensitive change) is owned by the **orchestrator**, not by a subagent and not inside a Workflow script. The Workflow script returns at the phase boundary; the orchestrator then uses `AskUserQuestion` or plan mode (`ExitPlanMode`) to get approval before launching the next phase. This keeps the approval decision in the main loop where the user can act on it.

Gates 3–6 are evidence checks the reviewer/validator/verifier/auditor roles perform; the orchestrator only escalates to the user when a gate blocks on a decision the user must make.

## Context packets and independence

Every role pass receives a bounded context packet (the field list is in `SKILL.md`). The packet *is* the subagent prompt. To preserve independence:

- Build each planner's packet from the Objective Contract and target material only — never another planner's plan.
- Issue sibling planner calls (and sibling red-team calls) as parallel calls in one message, or as one `parallel()` barrier, so nothing leaks between them.
- Keep validators out of drafter context and verifiers out of both where possible.
- If forbidden context leaks in, mark the artifact contaminated, rerun with a clean packet if feasible, or disclose and downgrade the independence claim.

## State, tracking, and continuity

- **Durable store:** write artifacts to `.adversarial-document-workflow/` and keep `state.json` as the snapshot of stage, gates, work packages, and open questions. This is the source of truth.
- **Live tracking:** mirror stage/gate progress with `TaskCreate`/`TaskUpdate` so the user sees movement. This is optional in `expedited` runs.
- **Memory:** the durable folder, not the Memory tool, owns evidence ledgers and artifact registries. Memory may hold a one-line pointer to an in-progress workflow for cross-session continuity, but never the ledger itself.

## Why there is no agent manifest

Claude decides whether to consult a skill from the `SKILL.md` `description`; there is no separate agent manifest, and triggering is carried entirely by the description frontmatter.
