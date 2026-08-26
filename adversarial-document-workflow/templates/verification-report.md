# Stage
Traceability Verification

# Role
Verifier

# Inputs Reviewed
- {{Objective Contract}}
- {{Integrated Revision Plan}}
- {{Work Package}}
- {{Implementation Report}}
- {{Validation Report}}

# Output Status
{{verified | verified_with_notes | incomplete | failed}}

## Verification Report

```json
{
  "work_package_id": "WP-001",
  "objective_trace": "{{objective to plan trace}}",
  "plan_trace": "{{plan to package trace}}",
  "implementation_trace": "{{package to implementation trace}}",
  "validation_trace": "{{implementation to validation trace}}",
  "incomplete_items": ["{{item}}"],
  "scope_violations": ["{{violation}}"],
  "verdict": "{{verified | verified_with_notes | incomplete | failed}}"
}
```

## Open Issues

- {{incomplete item or scope issue}}

## Evidence Summary

- {{artifact trace evidence}}

## Recommended Next Step

{{final audit | remediate | revise package | return to integrator}}
