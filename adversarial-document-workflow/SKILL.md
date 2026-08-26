---
name: adversarial-document-workflow
description: Evidence-gated adversarial workflow for general-purpose document creation and revision — reports, proposals, essays, plans, policies, guides, articles, documentation, and creative or worldbuilding prose. Use whenever the user asks for an adversarial document workflow, a red-team drafting or revision plan, an objective contract or document brief, independent planner passes, focused critique of a draft or outline, an integrated document plan, drafting work packages, single-owner drafting, independent validation, traceability verification, or a final audit of a written deliverable. Runs independent planners and focused red-team reviewers as parallel Agent/Task subagents (or a Workflow pipeline), integrates by adjudicating evidence rather than averaging opinions, decomposes into single-owner drafting packages, then validates, verifies, and audits behind six gates with an evidence ledger.
---

# Adversarial Document Workflow

Run a staged document workflow: diverge during planning, converge during drafting, verify with evidence. The orchestrator owns the workflow, builds bounded context packets, manages artifacts, enforces gates, reconciles disagreement, and stops at the user's requested stage.

This is a general-purpose document engine, not a coding tool. It produces and revises whatever the user's request calls for — a report, proposal, essay, white paper, plan, policy, guide, article, piece of documentation, or creative/worldbuilding prose. Independence is real: Claude has subagents and a Workflow tool, so the diverge → red-team → converge → verify shape runs as genuinely separate contexts instead of role-played sections of one chat.

Every role prompt in `prompts/` follows one engineered structure — **Lens** (the single perspective the role adopts), **Objective** (its mission and deliverable), **Requirements** (numbered, testable behaviors), **Anti-Patterns** (the failure modes that void its output) — plus Inputs, Output Contract, and Handoff. The prompt plus its context packet is the subagent's entire world.

## Operating Contract

Always:

1. Identify the objective, task type, audience, target materials, allowed scope, stopping point, and rigor.
2. Build an Objective Contract (the document brief) before planning.
3. Use independent planner passes with distinct lenses during divergent planning.
4. Use focused red-team reviews to disconfirm weak claims.
5. Integrate by adjudicating evidence, not averaging opinions.
6. Decompose approved plans into bounded work packages before drafting.
7. Draft one approved work package at a time (single owner per section).
8. Validate document quality independently from drafting.
9. Verify traceability separately from validation.
10. Final-audit only the evidence-backed result.

Do not:

- Treat critique as proof.
- Promote assumptions to observed facts.
- Let drafters see rejected alternatives unless a package requires them.
- Rewrite canon-sensitive or source-truth-bound material without approval.
- Claim completion beyond the highest gate that passed.
- Fall back from parallel subagents to sequential passes silently; tell the user and downgrade the independence claim.

## Intake

Ask only for missing required fields:

- Objective: what document must exist or change, and to what end.
- Task type: `create` (new document from a brief and sources) or `revise` (rework an existing document).
- Audience and purpose: who reads it, and whether it informs, persuades, instructs, entertains, or records.
- Target paths: source materials, references, and (for `revise`) the existing document.
- Stopping point: `document plan`, `work packages`, `draft`, `validation`, `verification`, or `final audit`.
- Rigor: `expedited`, `standard`, or `high`.

Use `AskUserQuestion` to collect missing fields when several are unknown. Defaults:

- `standard` rigor unless the work is small and low-risk or clearly high-stakes.
- `create` when no existing document is named; `revise` when one is.
- Infer audience, genre, voice, length, and format from the request where possible; record inferences as `Assumed` in the contract rather than interrogating the user.

Ask before: destructive changes, deleting files, canon or source-truth changes, large rewrites of existing material, public-facing voice changes, publication or distribution steps, and any change outside the approved package.

## Orchestration Model

Pick the most capable layer the environment allows. The role contracts (independence, lenses, gates, evidence) are identical across all three; only the substrate changes.

- **Tier 1 — Workflow tool (preferred for `standard`/`high`).** Drive the pipeline with the bundled reference script `scripts/adversarial-workflow.mjs`. Divergence is a `parallel()` barrier of planner `agent()` calls; focused critique is a `parallel()` barrier of red-team `agent()` calls; integration, package authoring, review, validation, verification, and audit are later stages. Pass the matching `schemas/*.json` as each agent's `schema` for validated structured output (the tool layer auto-retries on mismatch). Use `phase()` and `log()` to narrate gates. Use `isolation: 'worktree'` only when more than one drafter mutates files at once.
- **Tier 2 — direct Agent/Task subagents.** Spawn roles with the `Agent`/`Task` tool. Issue sibling planner calls (and sibling red-team calls) as multiple tool calls in a single message so they run in parallel and stay blind to each other. Route by `agentType`: `Explore` for read-only planners and red-team research, `Plan` for the integrator and work-package author, `general-purpose` for drafters and auditors. See `references/agent-roles.md`.
- **Tier 3 — sequential role passes (fallback).** If subagents are unavailable, run the same role prompts sequentially in one context, preserving context-packet boundaries by discipline (give each role only its allowed inputs; do not let later planners read earlier plans). Mark such artifacts as independence-downgraded and disclose it.

Gates that need user approval (Gate 1, Gate 2, and any approval-sensitive change) are handled by the orchestrator **between** phases via `AskUserQuestion` or plan mode (`ExitPlanMode`). A Workflow script does not call plan mode internally; it returns at a phase boundary so the orchestrator can seek approval before launching the next phase.

## Rigor Profiles

- `expedited`: one planner, one red-team reviewer, orchestrator integration, one work-package author/reviewer pass, one drafter, one validator, one verifier, final audit.
- `standard`: three independent planners (Reader & Purpose, Evidence & Sources, Structure & Craft), three focused red-team reviewers (Evidence & Claims, Structure & Argument, Reader & Purpose), one integrator, one work-package author, one work-package reviewer, one drafter per package, one validator, one verifier, final audit.
- `high`: standard plus an orchestrator challenge pass, two work-package reviewers with different lenses, explicit remediation loops, and stricter user-approval checks.

## Resource Routing

Load resources only when the current stage needs them. Before relying on a bundled resource, verify the relative path exists.

- Objective Contract: `prompts/00_objective_contract.md`, `schemas/objective_contract.schema.json`, `templates/objective-contract.md`
- Planner: `prompts/01_planner.md`, `schemas/revision_plan.schema.json`, `templates/revision-plan.md`
- Red Team: `prompts/02_red_team_evidence.md`, `prompts/02_red_team_structure.md`, `prompts/02_red_team_reader.md`; `schemas/red_team_review.schema.json`; `templates/red-team-review.md`
- Integrator: `prompts/03_integrator.md`, `schemas/integrated_revision_plan.schema.json`, `templates/integrated-plan.md`
- Work Package Author: `prompts/04_work_package_author.md`, `schemas/work_package.schema.json`, `templates/work-package.md`
- Work Package Reviewer: `prompts/05_work_package_reviewer.md`
- Drafter: `prompts/06_drafter.md`, `schemas/implementation_report.schema.json`, `templates/implementation-report.md`
- Validator: `prompts/07_validator.md`, `schemas/validation_report.schema.json`, `templates/validation-report.md`
- Verifier: `prompts/08_verifier.md`, `schemas/verification_report.schema.json`, `templates/verification-report.md`
- Final Auditor: `prompts/09_final_auditor.md`, `schemas/final_audit.schema.json`, `templates/final-audit.md`
- Shared artifacts: `schemas/evidence_item.schema.json`, `schemas/artifact_registry.schema.json`, `schemas/state.schema.json`, `templates/evidence-ledger.md`, `templates/artifact-registry.md`
- Claude orchestration: `references/orchestration.md` (role → primitive mapping, gates, context packets, fallback rules), `references/agent-roles.md` (role → `agentType`/model/effort table)
- Reference scripts: `scripts/adversarial-workflow.mjs` (runnable Workflow pipeline), `scripts/validate_skill.sh` (validator wrapper)
- Examples, only when useful for invocation shape: `examples/new-document-objective.md`, `examples/document-revision-objective.md`, `examples/ttrpg-revision-objective.md`

## Stage Flow

1. Objective Intake: collect or infer bounded inputs.
2. Objective Contract: define audience, purpose, genre, voice, scope, non-goals, constraints, success criteria, assumptions, approvals — Gate 1.
3. Independent Document Plans: independent evidence-tagged plans through distinct lenses.
4. Focused Red-Team Reviews: disconfirm the plans through Evidence & Claims, Structure & Argument, and Reader & Purpose lenses.
5. Integrated Document Plan: resolve conflicts, reject weak claims, fix the outline and voice, define the package strategy — Gate 2.
6. Work Package Authoring: small ordered drafting packages with acceptance criteria.
7. Work Package Review: approve, revise, split, or block packages — Gate 3.
8. Single-Owner Drafting: execute one approved package; report changed sections — Gate 4.
9. Independent Validation: check the drafted text against acceptance criteria — Gate 5.
10. Traceability Verification: map objective → plan → package → draft → validation — Gate 6.
11. Final Audit: approve, approve with disclosed risks, require remediation, reject, or block pending user decision.

Stop at the requested stage. If a gate blocks before that stage, report the blocking gate, evidence, and required remediation or user decision.

## Role Context Packets

Every role pass or subagent receives a bounded context packet. For Tier 1/2 it becomes the subagent's prompt; for Tier 3 it is the role section's input. Construct it before the role starts.

```text
# Subagent Context Packet
assignment_id:
stage:
role:
lens:
task_type:
rigor:
objective_contract_ref:
target_scope:
allowed_inputs:
excluded_inputs:
artifacts_available:
evidence_bundle:
constraints:
tool_permissions:
output_schema:
output_template:
acceptance_criteria:
failure_conditions:
handoff_target:
```

Minimize context without removing facts required for correctness. Include the Objective Contract, user hard constraints, relevant target material, applicable schemas/templates, known unresolved issues, and evidence needed for required claims.

Preserve independence:

- Planners do not see other planner outputs. Spawn them as sibling calls in one message (or a Workflow `parallel()` barrier).
- Red-team reviewers see assigned plans and evidence, not other red-team reviews unless assigned a comparative review.
- Validators are independent from drafters.
- Verifiers are independent from drafters and validators where possible.
- Final auditors may see all durable artifacts.

If forbidden context leaks into an independent pass, mark the artifact contaminated, rerun with a clean packet when feasible, or disclose the contamination and downgrade independence claims.

## Evidence Rules

Tag every major planning claim:

- `Observed`: directly verified from source documents, reference materials, or user instructions.
- `Inferred`: reasoned from observed facts but not directly stated.
- `Assumed`: adopted because plausible or necessary but not verified.
- `Unresolved`: cannot be verified from current context and may require research or a user decision.

Keep an evidence ledger when durable artifacts are produced. Each evidence item needs an ID, claim, tag, source, location, stage first used, consuming artifacts, confidence, and notes. The integrator may not turn `Assumed` or `Unresolved` claims into `Observed` claims.

## Gates

- Gate 1, Objective Contract: block if objective, task type, audience, target materials, stopping point, scope boundaries, major assumptions, approval-sensitive decisions, or required user decisions are missing or unstable.
- Gate 2, Integrated Plan: block if evidence is insufficient, disagreement is unadjudicated, user approval is required, the objective changed, scope is too broad, assumptions are unlabeled, or package boundaries are not draftable.
- Gate 3, Work Package: block if package scope is too large or vague, acceptance criteria are missing or untestable, validation is impossible, target sections are unspecified, two packages own the same section without sequencing, unresolved decisions remain, or user approval is required.
- Gate 4, Drafting: block if no implementation report exists, changed sections are unidentified, deviations are undisclosed, source-truth support is missing, scope was exceeded, or approval-sensitive changes were unauthorized.
- Gate 5, Validation: block if acceptance criteria were not checked, review found blocking defects, evidence is missing, validation was not independent, or assumptions are undisclosed.
- Gate 6, Verification: block if the draft does not map to the work package, the package does not map to the plan, the plan does not satisfy the objective, scope changed without authorization, approvals were skipped, or traceability evidence is missing.

Failure loops return to the earliest defective stage: Objective Contract or planning for planning failure; Work Package Author for package failure; Drafter for drafting defects; Integrator when validation exposes planning defects; Work Package Author, Drafter, Validator, or Integrator when verification identifies the defect source.

## Artifacts

When writing artifacts, prefer `.adversarial-document-workflow/` in the target workspace:

```text
.adversarial-document-workflow/
  state.json
  objective-contract.md
  evidence-ledger.json
  artifact-registry.json
  subagent-context-packets/
  revision-plans/
  red-team-reviews/
  integrated-revision-plan.md
  work-packages/
  work-package-reviews/
  implementation-reports/
  validation-reports/
  verification-reports/
  final-audit.md
```

Use stable IDs. Do not renumber work packages after drafting begins. Track live stage and gate status with `TaskCreate`/`TaskUpdate`; keep `state.json` as the durable snapshot. If file writing is not appropriate, keep artifacts in the conversation under stable headings.

## Task-Type Rules

`create` (new document):

- The Objective Contract is the source of truth for audience, purpose, genre, voice, length, and format; planners propose the outline, the integrator fixes it.
- Ground every factual claim in the mapped sources; where sources are silent, hedge or flag per the package rather than inventing.
- Deliver in the format the contract names (Markdown by default; use the `docx`, `pdf`, or `pptx` skills when the contract requires those formats).

`revise` (existing document):

- Inspect the document with `Read`/`Grep`/`Glob` before planning; diagnose before prescribing.
- Revise only approved sections. Preserve source truth, canon, required style, terminology, structural intent, and the user's voice.
- Avoid unapproved expansion, large rewrites, or tone shifts; ask before canon-changing or public-facing style changes.

Specialized profiles: when the contract names a precision-bound genre (rules text, legal or policy language, technical/API documentation, TTRPG material such as `ttrpg_srd_precise`), the validator applies that profile's checks — explicit values where required, complete procedures, precise normative language, continuity preservation, no unsupported canon or normative additions.

## Final Response

Report:

- What stage was reached.
- What changed or was created.
- Files or sections changed.
- Checks run.
- Validation and verification evidence.
- Remaining unresolved issues or risks.
- Recommended next step.

Do not claim final approval unless validation and traceability verification passed.
