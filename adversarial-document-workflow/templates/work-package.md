# Stage
Work Package Authoring

# Role
Work Package Author

# Inputs Reviewed
- {{Integrated Revision Plan}}
- {{Evidence Ledger}}

# Output Status
{{draft | approved | blocked}}

## Work Package

```json
{
  "id": "WP-001",
  "title": "{{title}}",
  "objective": "{{objective}}",
  "scope": ["{{scope item}}"],
  "out_of_scope": ["{{out-of-scope item}}"],
  "target_files_or_sections": ["{{file or section}}"],
  "prerequisites": ["{{WP-000 or none}}"],
  "required_changes": ["{{required change}}"],
  "implementation_notes": ["{{note}}"],
  "validation_checks": ["{{check}}"],
  "acceptance_criteria": ["{{criterion}}"],
  "risks": ["{{risk}}"],
  "rollback_or_remediation": ["{{rollback or remediation note}}"]
}
```

## Gate 3 Decision

{{APPROVED | APPROVED_WITH_NOTES | REVISE | BLOCKED}}: {{reason}}

## Open Issues

- {{open issue or none}}

## Evidence Summary

- {{plan action and evidence mapping}}

## Recommended Next Step

{{implement | revise package | ask user}}
