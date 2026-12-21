import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Badge, Box, Button, Heading, SectionMessage, Stack, Text, Textfield, useProductContext,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const context = useProductContext();
  const issueKey = context?.extension?.issue?.key;
  const [radar, setRadar] = useState(null);
  const [form, setForm] = useState({ issueKey: '', status: 'active', earliestShipDate: '', quote: '', owner: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (issueKey) invoke('getRadar', { issueKey }).then(setRadar).catch(e => setMsg(String(e)));
  }, [issueKey]);

  if (issueKey) {
    if (!radar) return <Text>Scanning decision vs. plan…</Text>;
    const bad = radar.status === 'contradiction';
    return (
      <Stack space="space.150">
        <Heading size="medium">{bad ? '🔴 Contradiction Radar' : '🟢 Contradiction Radar'}</Heading>
        <Badge appearance={bad ? 'removed' : 'added'}>{bad ? 'Decided ≠ Building' : 'Decided = Building'}</Badge>
        {radar.findings.map((f, i) => (
          <SectionMessage key={i} appearance={f.severity === 'contradiction' ? 'error' : 'success'} title={f.title}>
            <Text>{f.detail}</Text>
            {f.decisionEvidence ? <Text>Decision evidence: “{f.decisionEvidence}”</Text> : null}
            {f.issueEvidence ? <Text>Issue evidence: {f.issueEvidence}</Text> : null}
          </SectionMessage>
        ))}
        <Text>Try it: move the due date across the decision date, refresh — the card flips. No LLM, every verdict shows its evidence.</Text>
      </Stack>
    );
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const save = async () => {
    try {
      const d = await invoke('saveDecision', form);
      setMsg(`Linked ${d.issueKey}: ship no earlier than ${d.earliestShipDate}. Open that Jira issue — Contradiction Radar now watches it.`);
    } catch (e) { setMsg(String(e?.message || e)); }
  };
  return (
    <Stack space="space.150">
      <Heading size="medium">📡 Contradiction Radar — Decision</Heading>
      <Text>Record the decision once. The linked Jira issue is checked against it deterministically.</Text>
      <Textfield label="Jira issue key" placeholder="PAY-12" value={form.issueKey} onChange={set('issueKey')} />
      <Textfield label="Earliest ship date (YYYY-MM-DD)" placeholder="2026-12-28" value={form.earliestShipDate} onChange={set('earliestShipDate')} />
      <Textfield label="Status: active / postponed / cancelled" value={form.status} onChange={set('status')} />
      <Textfield label="Decision quote (evidence)" placeholder="Ship no earlier than Monday 28 Dec." value={form.quote} onChange={set('quote')} />
      <Textfield label="Owner" value={form.owner} onChange={set('owner')} />
      <Button appearance="primary" onClick={save}>Link decision to issue</Button>
      {msg ? <SectionMessage title="Radar"><Text>{msg}</Text></SectionMessage> : null}
    </Stack>
  );
};

ForgeReconciler.render(<React.StrictMode><App /></React.StrictMode>);
