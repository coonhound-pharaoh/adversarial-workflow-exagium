// adversarial-workflow.mjs
//
// Reference Workflow-tool pipeline for the adversarial-document-workflow skill.
// Run it with the Workflow tool:  Workflow({ scriptPath: ".../scripts/adversarial-workflow.mjs", args: {...} })
//
// It implements the diverge -> red-team -> integrate -> author -> review design segment, then a
// validate -> verify -> audit segment, with single-owner drafting done by the orchestrator
// (the main loop) between the two segments. User-approval gates (Gate 1 contract, Gate 2 plan) are
// NOT performed inside this script: the script returns at a phase boundary and the orchestrator uses
// AskUserQuestion / plan mode before launching the next segment.
//
// The Workflow runtime exposes agent(), parallel(), pipeline(), phase(), log(), args, and budget.
// It has NO filesystem access, so the agents themselves Read the prompt/schema/template files; the
// schemas below are inlined only to drive {schema} structured-output validation. They mirror
// schemas/*.json - keep them in sync if you change the JSON contracts.

export const meta = {
  name: 'adversarial-document-workflow',
  description: 'Evidence-gated adversarial document pipeline: independent planners -> focused red-team -> integrate -> work packages -> validate -> verify -> audit, run as real Claude subagents.',
  phases: [
    { title: 'Plan', detail: 'independent planners produce evidence-tagged document plans through distinct lenses' },
    { title: 'Red-Team', detail: 'focused reviewers disconfirm weak claims through distinct lenses' },
    { title: 'Integrate', detail: 'adjudicate evidence into one document plan + work-package strategy' },
    { title: 'Work Packages', detail: 'author and review ordered single-owner drafting packages' },
    { title: 'Validate', detail: 'independent validation of a drafted package' },
    { title: 'Verify', detail: 'traceability verification, independent of validation' },
    { title: 'Audit', detail: 'final evidence-based audit' },
  ],
}

// ---- inputs (with safe defaults) ----
const a = args || {}
const SKILL = a.skillRoot || '.'                       // path to this skill folder
const WORK = a.workspace || '.adversarial-document-workflow' // durable-artifact dir in the target workspace
const OBJECTIVE = a.objective || 'See the Objective Contract in the workspace.'
const MODE = a.mode || 'create'                        // create | revise
const RIGOR = a.rigor || 'standard'                    // expedited | standard | high
const TARGETS = a.targetPaths || []                    // array of paths/sections in scope
const STOP_AFTER = a.stopAfter || 'final audit'        // document plan | work packages | draft | validation | verification | final audit
const REDTEAM_PROMPTS = ['02_red_team_evidence.md', '02_red_team_structure.md', '02_red_team_reader.md']
const IMPL_PROMPT = '06_drafter.md'
const VAL_PROMPT = '07_validator.md'
const N_PLANNERS = RIGOR === 'expedited' ? 1 : 3
const N_REDTEAM = RIGOR === 'expedited' ? 1 : 3
const PLANNER_LENSES = ['Reader & Purpose', 'Evidence & Sources', 'Structure & Craft']
const REDTEAM_LENSES = ['Evidence & Claims Auditor', 'Structure & Argument Auditor', 'Reader & Purpose Auditor']

// ---- structured-output schemas (mirror schemas/*.json) ----
const sArr = { type: 'array', items: { type: 'string' } }
const REVISION_PLAN = { type: 'object', required: ['planner_id', 'summary', 'proposed_actions', 'confidence'],
  properties: { planner_id: { type: 'string' }, summary: { type: 'string' }, information_gathered: sArr,
    diagnosis: sArr, symptoms: sArr, consequences: sArr, proposed_actions: sArr,
    affected_files_or_sections: sArr, risks: sArr, acceptance_criteria: sArr, assumptions: sArr,
    unresolved_questions: sArr, evidence_items: sArr, confidence: { type: 'string' } } }
const RED_TEAM = { type: 'object', required: ['reviewer_id', 'review_lens', 'verdict'],
  properties: { reviewer_id: { type: 'string' }, review_lens: { type: 'string' }, plans_reviewed: sArr,
    major_defects: sArr, minor_defects: sArr, unsupported_claims: sArr, missed_risks: sArr,
    recommended_corrections: sArr, blocking_issues: sArr, verdict: { type: 'string' } } }
const INTEGRATED = { type: 'object', required: ['summary', 'selected_strategy', 'final_actions', 'work_package_strategy'],
  properties: { summary: { type: 'string' }, selected_strategy: { type: 'string' },
    rejected_alternatives: { type: 'array', items: { type: 'object', properties: { alternative: { type: 'string' }, reason_rejected: { type: 'string' } } } },
    resolved_discrepancies: sArr, unresolved_issues: sArr, final_actions: sArr,
    work_package_strategy: sArr, risk_register: sArr, validation_strategy: sArr,
    acceptance_criteria: sArr, evidence_items: sArr } }
const WP_SET = { type: 'object', required: ['packages'], properties: { packages: { type: 'array', items: {
  type: 'object', required: ['id', 'title', 'objective', 'target_files_or_sections', 'acceptance_criteria'],
  properties: { id: { type: 'string' }, title: { type: 'string' }, objective: { type: 'string' },
    scope: sArr, out_of_scope: sArr, target_files_or_sections: sArr, prerequisites: sArr,
    required_changes: sArr, implementation_notes: sArr, validation_checks: sArr,
    acceptance_criteria: sArr, risks: sArr, rollback_or_remediation: sArr } } } } }
const WP_REVIEW = { type: 'object', required: ['verdict'], properties: { verdict: { type: 'string' },
  per_package_notes: sArr, blocking_issues: sArr, recommended_corrections: sArr } }
const VALIDATION = { type: 'object', required: ['work_package_id', 'verdict'],
  properties: { work_package_id: { type: 'string' }, checks_performed: { type: 'array', items: { type: 'object',
    properties: { check: { type: 'string' }, result: { type: 'string' }, evidence: { type: 'string' }, notes: { type: 'string' } } } },
    defects_found: sArr, severity: { type: 'string' }, verdict: { type: 'string' } } }
const VERIFICATION = { type: 'object', required: ['work_package_id', 'verdict'],
  properties: { work_package_id: { type: 'string' }, objective_trace: { type: 'string' }, plan_trace: { type: 'string' },
    implementation_trace: { type: 'string' }, validation_trace: { type: 'string' }, incomplete_items: sArr,
    scope_violations: sArr, verdict: { type: 'string' } } }
const FINAL_AUDIT = { type: 'object', required: ['final_status', 'recommended_next_action'],
  properties: { workflow_id: { type: 'string' }, objective: { type: 'string' }, final_status: { type: 'string' },
    completed_work_packages: sArr, failed_or_blocked_work_packages: sArr, evidence_summary: sArr,
    remaining_risks: sArr, recommended_next_action: { type: 'string' } } }

const CONTRACT = `# Objective Contract
- Objective: ${OBJECTIVE}
- Task type: ${MODE}    Rigor: ${RIGOR}    Stop after: ${STOP_AFTER}
- Target paths/sections: ${JSON.stringify(TARGETS)}
- Skill resources live under: ${SKILL} (prompts/, schemas/, templates/)
- Durable artifacts go under: ${WORK}
Tag every major claim Observed / Inferred / Assumed / Unresolved. Cite source files for Observed claims.`

function packet(role, promptFile, lens, extra) {
  return `${CONTRACT}

## Role: ${role}
Read and follow your role prompt: ${SKILL}/prompts/${promptFile}
Lens: ${lens}
${extra || ''}
Inspect the real target material with Read/Grep/Glob before making claims. Do not exceed your role's
boundaries. Return your report as validated structured output against the schema named in the prompt.`
}

// ===================== SEGMENT 1: design =====================
phase('Plan')
const planners = (await parallel(
  Array.from({ length: N_PLANNERS }, (_, i) => () =>
    agent(packet(`Planner ${String.fromCharCode(65 + i)}`, '01_planner.md', PLANNER_LENSES[i],
      'Work alone; do not read other planners. Inspect assigned source materials before proposing content or changes.'),
      { schema: REVISION_PLAN, label: `planner-${String.fromCharCode(65 + i)}`, phase: 'Plan', agentType: 'Explore' }))
)).filter(Boolean)
log(`Planners complete: ${planners.length}/${N_PLANNERS}`)

phase('Red-Team')
const plansBlob = JSON.stringify(planners, null, 1)
const redteam = (await parallel(
  Array.from({ length: N_REDTEAM }, (_, i) => () =>
    agent(`${packet(`Red Team ${i + 1}`, REDTEAM_PROMPTS[i], REDTEAM_LENSES[i],
      'You see all planner outputs but no peer reviews. Disconfirm weak claims; do not rewrite plans.')}

## Planner outputs to review
${plansBlob}`,
      { schema: RED_TEAM, label: `redteam-${i + 1}`, phase: 'Red-Team', agentType: 'Explore' }))
)).filter(Boolean)
log(`Red-team complete: ${redteam.length}/${N_REDTEAM}`)
if (STOP_AFTER === 'document plan') return { planners, redteam }

phase('Integrate')
const integrated = await agent(`${packet('Integrator', '03_integrator.md', 'Evidence-based adjudication',
  'Synthesize, do not average. Reject unsupported claims; keep Assumed/Unresolved labels. This is the binding plan.')}

## Planner outputs
${plansBlob}

## Red-team reviews
${JSON.stringify(redteam, null, 1)}`,
  { schema: INTEGRATED, label: 'integrator', phase: 'Integrate', agentType: 'Plan' })
log('Integrated plan complete -> ORCHESTRATOR must seek Gate 2 user approval before authoring packages')

phase('Work Packages')
const wpSet = await agent(`${packet('Work Package Author', '04_work_package_author.md', 'Bounded decomposition',
  'Stable IDs (WP-001..). No two packages own the same section without sequencing. Hide no unresolved decisions.')}

## Integrated plan (binding)
${JSON.stringify(integrated, null, 1)}`,
  { schema: WP_SET, label: 'wp-author', phase: 'Work Packages', agentType: 'Plan' })

const wpReview = await agent(`${packet('Work Package Reviewer', '05_work_package_reviewer.md', 'Gate 3 audit',
  'Block too-broad, vague, or unvalidatable packages. Verify dependency order and that acceptance criteria are testable.')}

## Integrated plan
${JSON.stringify(integrated, null, 1)}

## Packages to review
${JSON.stringify(wpSet, null, 1)}`,
  { schema: WP_REVIEW, label: 'wp-reviewer', phase: 'Work Packages', agentType: 'Plan' })
log('Work packages reviewed (Gate 3). Single-owner drafting is performed by the orchestrator next.')
if (STOP_AFTER === 'work packages') return { planners, redteam, integrated, wpSet, wpReview }

// ===================== SINGLE-OWNER DRAFTING (orchestrator) =====================
// Drafting is intentionally NOT fanned out here: the orchestrator (or one drafter agent per package,
// in dependency order, using prompts/06_drafter.md) writes the sections as a single owner, then
// records an implementation report. Re-enter this script for the validate/verify/audit segment,
// passing the drafted package id and its implementation report via args, OR run those roles as the
// segment below against a chosen package.

// ===================== SEGMENT 2: validate -> verify -> audit =====================
const TARGET_WP = a.implementedWorkPackageId
const IMPL_REPORT = a.implementationReport
if (TARGET_WP && IMPL_REPORT) {
  phase('Validate')
  const validation = await agent(`${packet('Validator', VAL_PROMPT, 'Acceptance-criteria check (independent of the drafter)',
    'Check the drafted text against every acceptance criterion. Give evidence for every check. Do not rewrite unless in remediation mode.')}

## Work package
${JSON.stringify((wpSet.packages || []).find(p => p.id === TARGET_WP) || TARGET_WP, null, 1)}

## Implementation report
${typeof IMPL_REPORT === 'string' ? IMPL_REPORT : JSON.stringify(IMPL_REPORT, null, 1)}`,
    { schema: VALIDATION, label: `validate-${TARGET_WP}`, phase: 'Validate', agentType: 'general-purpose' })
  if (STOP_AFTER === 'validation') return { wpSet, validation }

  phase('Verify')
  const verification = await agent(`${packet('Verifier', '08_verifier.md', 'Traceability (independent of validation)',
    'Trace objective -> plan -> package -> draft -> validation. Find incomplete work even if checks passed.')}

## Artifacts
Work package ${TARGET_WP}; integrated plan and validation report are in ${WORK}.
## Validation report
${JSON.stringify(validation, null, 1)}`,
    { schema: VERIFICATION, label: `verify-${TARGET_WP}`, phase: 'Verify', agentType: 'general-purpose' })
  if (STOP_AFTER === 'verification') return { wpSet, validation, verification }

  phase('Audit')
  const audit = await agent(`${packet('Final Auditor', '09_final_auditor.md', 'Decisive evidence-based outcome',
    'Disclose residual risks, skipped checks, unresolved claims. Do not synthesize new plans unless remediation is required.')}

## Validation
${JSON.stringify(validation, null, 1)}
## Verification
${JSON.stringify(verification, null, 1)}`,
    { schema: FINAL_AUDIT, label: 'final-audit', phase: 'Audit', agentType: 'general-purpose' })
  return { planners, redteam, integrated, wpSet, wpReview, validation, verification, audit }
}

return { planners, redteam, integrated, wpSet, wpReview, note: 'Draft a package as single owner (prompts/06_drafter.md), then re-run with args.implementedWorkPackageId + args.implementationReport for validate/verify/audit.' }
