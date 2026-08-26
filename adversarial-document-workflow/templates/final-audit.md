# Stage
Final Audit

# Role
Final Auditor

# Inputs Reviewed
- {{Objective Contract}}
- {{Integrated Revision Plan}}
- {{Work Packages}}
- {{Implementation Reports}}
- {{Validation Reports}}
- {{Verification Reports}}

# Output Status
{{approved | approved_with_disclosed_risks | remediation_required | rejected | blocked_pending_user_decision}}

## Final Audit

```json
{
  "workflow_id": "{{WF-YYYYMMDD-HHMMSS}}",
  "objective": "{{objective}}",
  "final_status": "{{approved | approved_with_disclosed_risks | remediation_required | rejected | blocked_pending_user_decision}}",
  "completed_work_packages": ["WP-001"],
  "failed_or_blocked_work_packages": ["WP-002"],
  "evidence_summary": ["{{evidence summary}}"],
  "remaining_risks": ["{{risk}}"],
  "recommended_next_action": "{{next action}}"
}
```

## Open Issues

- {{material unresolved issue or none}}

## Evidence Summary

- {{completed package, validation, and verification evidence}}

## Recommended Next Step

{{approve | remediate | reject | ask user}}
