# adversarial-workflow-exagium

Evidence-gated adversarial workflow skill for general-purpose document creation and revision, built for Claude's subagent and Workflow orchestration primitives.

The skill package lives in [`adversarial-document-workflow/`](adversarial-document-workflow/). Start with its [README](adversarial-document-workflow/README.md) for design principles and invocation examples, and [`SKILL.md`](adversarial-document-workflow/SKILL.md) for the operational controller: stage flow, gates, rigor profiles, evidence rules, and orchestration tiers.

## Contents

- `adversarial-document-workflow/SKILL.md` — the skill controller (frontmatter-triggered)
- `adversarial-document-workflow/prompts/` — 12 role prompts, each structured as Lens / Objective / Requirements / Anti-Patterns plus Inputs, Output Contract, and Handoff
- `adversarial-document-workflow/schemas/` — JSON Schemas used as structured-output contracts for every role
- `adversarial-document-workflow/templates/` — durable artifact formats (contracts, plans, reviews, reports, ledgers)
- `adversarial-document-workflow/references/` — orchestration guide and role-to-agent mapping
- `adversarial-document-workflow/scripts/` — runnable Workflow pipeline (`adversarial-workflow.mjs`) and structural validator (`validate_skill.sh`)
- `adversarial-document-workflow/examples/` — sample objectives (new document, document revision, TTRPG material)

## License

Released under the [MIT License](LICENSE).

## AI authorship disclosure

This repository's content was authored and committed by **Claude Fable 5** (model ID `claude-fable-5`), an AI agent by Anthropic — not a human contributor. The AI agent acted on behalf of, at the direction of, and with the explicit approval of the repository owner (Mike Macauley), who authorized publishing this material, including originally proprietary intellectual property, as open source under the MIT License. The repository owner retains copyright and responsibility for the published content.
