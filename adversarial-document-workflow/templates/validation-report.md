# Stage
Independent Validation

# Role
Validator

# Inputs Reviewed
- {{Work Package}}
- {{Implementation Report}}
- {{changed files or sections}}

# Output Status
{{pass | pass_with_notes | fail | blocked}}

## Validation Report

```json
{
  "work_package_id": "WP-001",
  "checks_performed": [
    {
      "check": "{{check}}",
      "result": "{{pass | fail | skipped | blocked}}",
      "evidence": "{{evidence}}",
      "notes": "{{notes}}"
    }
  ],
  "defects_found": ["{{defect}}"],
  "severity": "{{none | low | medium | high | blocking}}",
  "verdict": "{{pass | pass_with_notes | fail | blocked}}"
}
```

## Open Issues

- {{defect or unresolved check}}

## Evidence Summary

- {{check and evidence}}

## Recommended Next Step

{{verify | return to implementer | return to planning}}
