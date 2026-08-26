# Stage
Focused Red-Team Review

# Role
{{reviewer_id}}

# Inputs Reviewed
- {{Objective Contract}}
- {{Revision Plans}}
- {{Evidence Ledger}}

# Output Status
{{pass | pass_with_notes | revise | fail}}

## Red-Team Review

```json
{
  "reviewer_id": "{{reviewer_id}}",
  "review_lens": "{{review_lens}}",
  "plans_reviewed": ["Planner A", "Planner B", "Planner C"],
  "major_defects": ["{{defect}}"],
  "minor_defects": ["{{defect}}"],
  "unsupported_claims": ["{{claim}}"],
  "missed_risks": ["{{risk}}"],
  "recommended_corrections": ["{{correction}}"],
  "blocking_issues": ["{{issue}}"],
  "verdict": "{{pass | pass_with_notes | revise | fail}}"
}
```

## Open Issues

- {{blocking issue or none}}

## Evidence Summary

- {{plan/evidence references}}

## Recommended Next Step

{{return to planners | send to integrator}}
