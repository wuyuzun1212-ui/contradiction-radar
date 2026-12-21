// Deterministic contradiction rules. No LLM: every verdict is reproducible
// from the two evidence records shown to the user.
function day(value) {
  if (!value) return null;
  const m = String(value).slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  return Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000;
}

export function evaluate(decision, issue) {
  const findings = [];
  if (!decision) {
    return { status: 'unlinked', findings: [{
      severity: 'info', rule: 'no-decision',
      title: 'No linked decision yet',
      detail: 'Add the Contradiction Radar macro to a Confluence decision page and link this issue key.',
    }] };
  }
  const earliest = day(decision.earliestShipDate);
  const due = day(issue?.dueDate);
  if (earliest !== null && due !== null && due < earliest) {
    findings.push({
      severity: 'contradiction', rule: 'ship-date',
      title: 'Planned ship date breaks the decision',
      detail: `Decision says ship no earlier than ${decision.earliestShipDate}; this issue is due ${issue.dueDate} (${earliest - due} day(s) too early).`,
      decisionEvidence: decision.quote || '',
      issueEvidence: `${issue.key} due ${issue.dueDate}`,
    });
  }
  const status = String(issue?.status || '').toLowerCase();
  if (decision.status === 'postponed' && ['in progress', 'in review'].includes(status)) {
    findings.push({
      severity: 'contradiction', rule: 'postponed-but-building',
      title: 'Decided to postpone, still building',
      detail: `Decision status is postponed, but ${issue.key} is "${issue.status}".`,
      decisionEvidence: decision.quote || '',
      issueEvidence: `${issue.key} status ${issue.status}`,
    });
  }
  if (decision.status === 'cancelled' && status && !['done', 'cancelled', 'canceled'].includes(status)) {
    findings.push({
      severity: 'contradiction', rule: 'cancelled-but-open',
      title: 'Cancelled decision, open issue',
      detail: `Decision status is cancelled, but ${issue.key} is still "${issue.status}".`,
      decisionEvidence: decision.quote || '',
      issueEvidence: `${issue.key} status ${issue.status}`,
    });
  }
  if (!findings.length) {
    findings.push({
      severity: 'aligned', rule: 'aligned',
      title: 'Decided = building',
      detail: `No contradiction: decision (${decision.status}, earliest ${decision.earliestShipDate || 'unset'}) matches ${issue?.key || 'issue'} (due ${issue?.dueDate || 'unset'}, ${issue?.status || 'unknown'}). Change the due date to before the decision date and this card turns red.`,
      decisionEvidence: decision.quote || '',
      issueEvidence: issue ? `${issue.key} due ${issue.dueDate || 'unset'} · ${issue.status || ''}` : '',
    });
  }
  return {
    status: findings.some(f => f.severity === 'contradiction') ? 'contradiction' : 'aligned',
    findings,
  };
}
