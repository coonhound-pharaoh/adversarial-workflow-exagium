# Stage
Objective Contract

# Role
Orchestrator

# Inputs Reviewed
- {{INPUTS_REVIEWED}}

# Output Status
{{draft | approved | blocked}}

## Objective Contract

```json
{
  "workflow_id": "{{WF-YYYYMMDD-HHMMSS}}",
  "mode": "{{create | revise}}",
  "rigor": "{{expedited | standard | high}}",
  "objective": "{{objective}}",
  "background": "{{background}}",
  "audience": "{{who reads it, what they know, what they must do afterward}}",
  "purpose": "{{inform | persuade | instruct | entertain | record}}",
  "genre_and_form": "{{document type, length budget, format, mandated structure}}",
  "target_paths": ["{{path-or-document}}"],
  "in_scope": ["{{scope item}}"],
  "out_of_scope": ["{{out-of-scope item}}"],
  "constraints": ["{{constraint}}"],
  "style_and_voice_rules": ["{{rule}}"],
  "success_criteria": ["{{criterion}}"],
  "acceptance_checks": ["{{check}}"],
  "known_risks": ["{{risk}}"],
  "open_questions": ["{{question}}"],
  "assumptions": ["{{assumption}}"],
  "user_approval_required_before": ["{{drafting | large_rewrite | destructive_change | canon_change | publication}}"]
}
```

## Gate 1 Decision

{{PROCEED | BLOCKED}}: {{reason}}

## Open Issues

- {{open issue or none}}

## Evidence Summary

- {{evidence item summary}}

## Recommended Next Step

{{next step}}
