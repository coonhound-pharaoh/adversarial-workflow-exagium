# Adversarial Document Workflow

Evidence-gated adversarial workflow for general-purpose document creation and revision — reports, proposals, essays, plans, policies, guides, articles, documentation, and creative or worldbuilding prose. It is derived from the code-oriented `adversarial-workflow-agentic` skill: the staged adversarial architecture is preserved, but every role is re-aimed at documents, and every role prompt is rebuilt around a modern engineered structure (Lens / Objective / Requirements / Anti-Patterns).

The skill is orchestrator-led. It creates an Objective Contract (the document brief), sends planning through independent lens-assigned planners and focused red-team review, integrates a binding document plan, decomposes that plan into single-owner drafting packages, then guides drafting followed by independent validation, traceability verification, and final audit.

## Design principles

- **Real independence, not role-play.** Planners and red-team reviewers run as parallel `Agent`/`Task` subagents (or a Workflow `parallel()` barrier), so divergent passes are genuinely blind to each other.
- **Engineered prompts.** Every role prompt shares one skeleton — Lens (the single perspective, including what the role deliberately ignores), Objective, numbered Requirements, and explicit Anti-Patterns — plus Inputs, Output Contract, and Handoff. Distinct lenses are what keep parallel critics from converging on the same generic review.
- **Adjudication over averaging.** The integrator picks winners claim by claim on evidence quality, records rejected alternatives, and may never upgrade `Assumed` to `Observed`.
- **Structured output by contract.** Each role returns its report against the matching `schemas/*.json` passed as the subagent `schema`; the tool layer validates and auto-retries.
- **A runnable pipeline.** `scripts/adversarial-workflow.mjs` is a reference Workflow script implementing diverge -> red-team -> integrate -> author -> review -> draft -> validate -> verify -> audit.

## Primary resources

- `SKILL.md`: operational controller and stage gates
- `prompts/`: role-specific prompts (each a self-contained context packet with the Lens/Objective/Requirements/Anti-Patterns skeleton), loaded only for the active stage
- `templates/`: durable artifact formats
- `schemas/`: JSON schemas used as structured-output contracts
- `references/`: Claude orchestration guide (`orchestration.md`) and the role-to-`agentType` table (`agent-roles.md`)
- `scripts/`: runnable Workflow pipeline (`adversarial-workflow.mjs`) and the validator wrapper (`validate_skill.sh`)
- `examples/`: sample objectives for new-document creation, document revision, and TTRPG material

## Invoke

Trigger the skill by describing the work; Claude matches it from the description. A complete request looks like:

```text
Use the adversarial-document-workflow skill.
Objective: Write a decision brief recommending a documentation platform, for the engineering leadership team.
Task type: create.
Audience: engineering directors; skim-readers; decide in one meeting.
Target paths:
- notes/platform-eval/
- vendor-quotes/
Stop after: draft.
Rigor: standard.
```

If the request is incomplete, the skill asks only for objective, task type, audience/purpose, target materials, stopping point, and rigor — and infers the rest as labeled assumptions.

## Orchestration options

1. **Workflow tool (preferred for standard/high rigor).** Let Claude orchestrate the parallel subagents via `scripts/adversarial-workflow.mjs`. See `references/orchestration.md`.
2. **Direct subagents.** Spawn each role with the `Agent`/`Task` tool, issuing sibling planner and red-team calls in a single message for parallel independence.
3. **Sequential fallback.** If subagents are unavailable, run the role prompts sequentially while preserving context-packet boundaries. The fallback is never silent: the orchestrator discloses it and downgrades the independence claim.

Durable artifacts are written under `.adversarial-document-workflow/` in the target workspace.
