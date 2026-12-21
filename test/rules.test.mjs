import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate } from '../src/lib/rules.js';

const decision = { status:'active', earliestShipDate:'2026-12-28', quote:'Ship no earlier than Monday 28 Dec.' };

test('due before decision date is a contradiction with evidence', () => {
  const r = evaluate(decision, { key:'PAY-12', dueDate:'2026-12-25', status:'In Progress' });
  assert.equal(r.status, 'contradiction');
  assert.match(r.findings[0].detail, /3 day/);
  assert.equal(r.findings[0].decisionEvidence, decision.quote);
});

test('moving due date to the decision date clears the card', () => {
  const r = evaluate(decision, { key:'PAY-12', dueDate:'2026-12-28', status:'In Progress' });
  assert.equal(r.status, 'aligned');
});

test('postponed decision + in-progress issue contradicts', () => {
  const r = evaluate({...decision,status:'postponed'}, { key:'PAY-12', dueDate:'2027-01-05', status:'In Progress' });
  assert.equal(r.findings[0].rule, 'postponed-but-building');
});

test('unlinked issue explains the one setup step', () => {
  assert.equal(evaluate(null, {key:'PAY-12'}).status, 'unlinked');
});
