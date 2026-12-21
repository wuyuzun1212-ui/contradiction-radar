import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';
import { kvs } from '@forge/kvs';
import { evaluate } from '../lib/rules.js';

const resolver = new Resolver();
const keyFor = (issueKey) => `decision:${String(issueKey || '').trim().toUpperCase()}`;

resolver.define('saveDecision', async ({ payload, context }) => {
  const issueKey = String(payload.issueKey || '').trim().toUpperCase();
  if (!/^[A-Z][A-Z0-9]+-\d+$/.test(issueKey)) throw new Error('Enter a valid Jira issue key, e.g. PAY-12');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(payload.earliestShipDate || '')) throw new Error('Earliest ship date must be YYYY-MM-DD');
  const decision = {
    issueKey,
    status: ['active', 'postponed', 'cancelled'].includes(payload.status) ? payload.status : 'active',
    earliestShipDate: payload.earliestShipDate,
    quote: String(payload.quote || '').slice(0, 500),
    owner: String(payload.owner || '').slice(0, 100),
    pageId: context?.extension?.content?.id || null,
    savedAt: new Date().toISOString(),
  };
  await kvs.set(keyFor(issueKey), decision);
  return decision;
});

resolver.define('getRadar', async ({ payload, context }) => {
  const issueKey = String(payload?.issueKey || context?.extension?.issue?.key || '').trim().toUpperCase();
  if (!issueKey) return { status: 'unlinked', findings: [], decision: null, issue: null };
  const decision = await kvs.get(keyFor(issueKey));
  let issue = { key: issueKey, dueDate: null, status: null, summary: '' };
  try {
    const res = await api.asApp().requestJira(
      route`/rest/api/3/issue/${issueKey}?fields=${'summary,duedate,status'}`,
      { headers: { Accept: 'application/json' } },
    );
    if (res.ok) {
      const data = await res.json();
      issue = {
        key: data.key || issueKey,
        summary: data.fields?.summary || '',
        dueDate: data.fields?.duedate || null,
        status: data.fields?.status?.name || null,
      };
    }
  } catch (_) { /* panel still renders decision evidence */ }
  return { ...evaluate(decision || null, issue), decision: decision || null, issue };
});

export const handler = resolver.getDefinitions();
