// Console smoke tests

import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import SOCAnalystSim from '../src/SOCAnalystSim.jsx';
import { NAV_GROUPS } from '../src/app/nav.js';
import { SCENARIOS } from '../src/data/scenarios/index.js';
import { INCIDENTS } from '../src/data/incidents/index.js';
import { labFor } from '../src/engine/detectionLab.js';
import { RUN_SIZE } from '../src/engine/fasttriage.js';
import { instantiateScenario } from '../src/engine/scenarioVariants.js';

const SHIFT_KEY = 'soc-analyst-sim:shift:v2';
const EGGS_KEY = 'soc-analyst-sim:eggs:v1';

const nav = () => within(screen.getByRole('navigation', { name: 'Console sections' }));
const goTo = (label) => fireEvent.click(nav().getByRole('button', { name: label }));
const openTab = (name) => fireEvent.click(screen.getByRole('tab', { name: new RegExp(`^${name}`) }));

// Scenario on screen
function currentScenario() {
  const ref = document.querySelector('main code').textContent;
  const saved = JSON.parse(window.localStorage.getItem(SHIFT_KEY));
  const base = SCENARIOS.find((s) => s.alert.ref === ref);
  return instantiateScenario(base, `${saved.shiftStartedAt}:${saved.deal}`);
}

// Work a case end to end
async function workCurrentCase() {
  const scenario = currentScenario();
  const truth = scenario.truth;

  openTab('Investigate');
  const key = truth.requiredSearches[0];
  const search = scenario.searches.find((s) => s.id === key || s.satisfies === key);
  fireEvent.change(screen.getByLabelText('Search query'), {
    target: { value: `index=${search.match.index} ${(search.match.terms || []).join(' ')}` },
  });
  fireEvent.change(screen.getByLabelText('Time range'), { target: { value: '30d' } });
  fireEvent.click(screen.getByRole('button', { name: 'Search' }));
  await screen.findByText(search.note);

  openTab('Respond');
  for (const [i, id] of truth.requiredActions.entries()) {
    const action = scenario.actions.find((a) => a.id === id);
    let el = screen.getByText(action.label);
    while (el && !within(el).queryByRole('button', { name: 'Take action' })) el = el.parentElement;
    fireEvent.click(within(el).getByRole('button', { name: 'Take action' }));
    fireEvent.click(within(el).getByRole('button', { name: 'Confirm' }));
    // Each action taken adds one Result panel to the page.
    await waitFor(() => expect(screen.getAllByText('Result')).toHaveLength(i + 1));
  }

  openTab('Report');
  fireEvent.change(document.getElementById('field-classification'), { target: { value: truth.classification } });
  fireEvent.change(document.getElementById('field-severity'), { target: { value: truth.severity } });
  fireEvent.change(document.getElementById('field-mitre'), { target: { value: truth.mitreTechnique } });
  fireEvent.click(await screen.findByRole('button', { name: new RegExp(truth.mitreTechnique.replace('.', '\\.')) }));
  fireEvent.change(document.getElementById('field-summary'), {
    target: { value: 'Worked the alert from the evidence, contained it, and escalated per the runbook.' },
  });
  fireEvent.change(document.getElementById('field-escalation'), { target: { value: truth.escalation } });
  fireEvent.click(screen.getByRole('button', { name: /Submit report and close alert/ }));
  return scenario;
}

describe('the console shell', () => {
  it('draws the sections in the grouped order the rail is meant to have', () => {
    render(<SOCAnalystSim />);
    const nav = screen.getByRole('navigation', { name: 'Console sections' });
    const labels = within(nav).getAllByRole('button').map((b) => b.getAttribute('aria-label'));
    expect(labels).toEqual(NAV_GROUPS.flat().map((v) => v.label));
    expect(labels).toEqual([
      'Dashboard', 'Alert queue',
      'Alert triage', 'Fast triage', 'Tier 2 desk',
      'Career path', 'Your progress', 'Leaderboard',
      'Company', 'Security org', 'Settings',
    ]);
    // A divider between each group.
    expect(nav.querySelectorAll('[role="separator"]')).toHaveLength(NAV_GROUPS.length - 1);
  });

  it('starts as a Trainee with a full queue', () => {
    render(<SOCAnalystSim />);
    const header = screen.getByRole('banner');
    expect(within(header).getByText('Trainee')).toBeTruthy();
    expect(within(header).getByText('7 open')).toBeTruthy();
    expect(within(header).getByText('0 closed')).toBeTruthy();
  });

  it('opens on the view named in the URL hash, and every section answers to its own hash', async () => {
    window.location.hash = '#leaderboard';
    render(<SOCAnalystSim />);
    expect(await screen.findByRole('heading', { name: 'Leaderboard', level: 1 })).toBeTruthy();
    for (const { id, label } of NAV_GROUPS.flat()) {
      goTo(label);
      expect(window.location.hash).toBe(`#${id}`);
    }
    // Let the last lazy view settle before teardown
    await screen.findByRole('main');
  });

  it('has a skip link that moves focus to the main content without touching the hash', async () => {
    render(<SOCAnalystSim />);
    await screen.findByRole('main');
    const skip = screen.getByText('Skip to main content');
    fireEvent.click(skip);
    expect(document.activeElement.tagName).toBe('MAIN');
    expect(window.location.hash).not.toBe('#');
  });
});

describe('the core loop on a real dealt case', () => {
  it('investigate, respond, report and debrief, end to end', async () => {
    render(<SOCAnalystSim />);
    goTo('Alert queue');
    const scenario = await workCurrentCase();

    // Closed, scored, Debrief shown
    expect(await screen.findByRole('tab', { name: /^Debrief/ })).toBeTruthy();
    expect(within(screen.getByRole('banner')).getByText('1 closed')).toBeTruthy();
    expect(within(screen.getByRole('banner')).getByText('6 open')).toBeTruthy();
    expect(screen.getAllByText(/\/100/).length).toBeGreaterThan(0);

    // Saved shift has the closed case
    const saved = JSON.parse(window.localStorage.getItem(SHIFT_KEY));
    const result = saved.cases[scenario.id].result;
    expect(result.submission.classification).toBe(scenario.truth.classification);
    expect(result.submission.escalation).toBe(scenario.truth.escalation);
    expect(result.score.overallScore).toBeGreaterThan(0);
  });

  it('lets you write a detection rule on the debrief, and keeps it apart from the case score', async () => {
    render(<SOCAnalystSim />);
    goTo('Alert queue');
    const scenario = await workCurrentCase();
    await screen.findByRole('tab', { name: /^Debrief/ });
    const caseScore = JSON.parse(window.localStorage.getItem(SHIFT_KEY)).cases[scenario.id].result.score.overallScore;
    const lab = labFor(scenario);

    // A rule that matches everything is refused, with a reason
    const input = screen.getByLabelText('Your rule');
    fireEvent.change(input, { target: { value: 'index=edr' } });
    fireEvent.click(screen.getByRole('button', { name: 'Test rule' }));
    expect(await screen.findByText(/matches every event/)).toBeTruthy();

    // The reference rule ships clean
    fireEvent.change(input, { target: { value: lab.reference } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit rule' }));
    expect(await screen.findByText('Rule score 100/100')).toBeTruthy();
    expect(screen.getByText(/0 false positives/)).toBeTruthy();
    expect(screen.getByText(lab.why)).toBeTruthy();

    const saved = JSON.parse(window.localStorage.getItem(SHIFT_KEY)).cases[scenario.id];
    expect(saved.detection.score).toBe(100);
    expect(saved.result.score.overallScore).toBe(caseScore);
  });

  it('previews a Tier 2 incident from the desk: handoff, scope, timeline, graded debrief, nothing recorded', async () => {
    render(<SOCAnalystSim />);
    goTo('Tier 2 desk');
    expect(screen.getByText('Opens at Tier 1 Analyst')).toBeTruthy();
    const incident = INCIDENTS[0];
    fireEvent.click(screen.getAllByRole('button', { name: 'Preview' })[0]);

    // Joins the queue, opens on the handoff
    expect(await screen.findByText('Handoff from Tier 1')).toBeTruthy();
    expect(screen.getByText(incident.handoff.note)).toBeTruthy();

    // Scope: tick the right things
    openTab('Scope');
    for (const id of incident.truth.scope) {
      fireEvent.click(screen.getByLabelText(incident.scope.candidates.find((c) => c.id === id).label));
    }
    // Timeline: cards start shuffled; move the first event to the top
    openTab('Timeline');
    const first = incident.timeline.events.find((e) => e.id === incident.truth.timeline[0]).text;
    while (within(screen.getByRole('list', { name: 'Timeline' })).getAllByRole('listitem')[0].textContent.indexOf(first) === -1) {
      fireEvent.click(screen.getByRole('button', { name: `Move "${first}" earlier` }));
    }

    // Tier 2 escalation wording
    openTab('Report');
    expect(screen.getByRole('option', { name: 'Hand to Incident Response' })).toBeTruthy();
    expect(screen.queryByRole('option', { name: 'Escalate to Tier 2 Analyst' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Skip to debrief/ }));
    const n = incident.truth.scope.length;
    expect(await screen.findByText(new RegExp(`Scope · ${n}/${n} found`))).toBeTruthy();
    expect(screen.getByText(/First event:/)).toBeTruthy();
    const saved = JSON.parse(window.localStorage.getItem(SHIFT_KEY));
    expect(saved.escalations).toEqual([{ id: incident.id, preview: true }]);
    expect(saved.cases[incident.id].assisted).toBe(true);
  });

  it('looks up a host from inside a case and a person in the Company directory', async () => {
    render(<SOCAnalystSim />);
    goTo('Company');
    openTab('People');
    fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'wire' } });
    expect(screen.getByText('Hannah Stern')).toBeTruthy();

    goTo('Alert queue');
    openTab('Intel');
    fireEvent.change(screen.getByLabelText('Host or user'), { target: { value: '10.20.9.14' } });
    fireEvent.click(screen.getByRole('button', { name: 'Look up' }));
    expect(await screen.findByText(/vulnscan-01 \(Scanner/)).toBeTruthy();
  });

  it('keeps the work across a reload', async () => {
    const first = render(<SOCAnalystSim />);
    goTo('Alert queue');
    await workCurrentCase();
    await screen.findByRole('tab', { name: /^Debrief/ });
    first.unmount();

    render(<SOCAnalystSim />);
    expect(within(screen.getByRole('banner')).getByText('1 closed')).toBeTruthy();
    expect(within(screen.getByRole('banner')).getByText('6 open')).toBeTruthy();
  });

  it('explains a search that is right but too narrow instead of showing nothing', async () => {
    render(<SOCAnalystSim />);
    goTo('Alert queue');
    const scenario = currentScenario();
    const search = scenario.searches.find((s) => (s.needsWindow || 0) > 15);
    openTab('Investigate');
    fireEvent.change(screen.getByLabelText('Search query'), {
      target: { value: `index=${search.match.index} ${(search.match.terms || []).join(' ')}` },
    });
    // Default 15m range
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(await screen.findByText(/widen the time picker/i)).toBeTruthy();
  });
});

describe('the shift report', () => {
  it('previews mid-shift with the case just closed, copies as text, and closes on Escape', async () => {
    render(<SOCAnalystSim />);
    goTo('Alert queue');
    await workCurrentCase();
    await screen.findByRole('tab', { name: /^Debrief/ });

    goTo('Dashboard');
    fireEvent.click(screen.getByRole('button', { name: /Preview shift report/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Shift report' });
    expect(within(dialog).getByText('Preview: shift still running')).toBeTruthy();
    expect(within(dialog).getByText('1 of 7')).toBeTruthy();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Copy summary' }));
    await waitFor(() => expect(navigator.clipboard.writeText).toHaveBeenCalled());
    expect(navigator.clipboard.writeText.mock.calls[0][0]).toMatch(/^Shift report: /);

    fireEvent.keyDown(document.body, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Shift report' })).toBeNull());
  });

  it('opens after End shift and stays reopenable from Your progress', async () => {
    render(<SOCAnalystSim />);
    goTo('Alert queue');
    await workCurrentCase();
    await screen.findByRole('tab', { name: /^Debrief/ });

    fireEvent.click(screen.getByRole('button', { name: /^End shift/ }));
    // Handoff review first
    const review = await screen.findByRole('dialog', { name: /Review handoff/ });
    fireEvent.click(within(review).getByRole('button', { name: /end shift/i }));
    const report = await screen.findByRole('dialog', { name: 'Shift report' });
    expect(within(report).getByText('Shift ended')).toBeTruthy();
    expect(within(report).getByRole('button', { name: 'Start next shift' })).toBeTruthy();
    fireEvent.click(within(report).getByRole('button', { name: 'Start next shift' }));

    // A fresh hand was dealt underneath.
    expect(within(screen.getByRole('banner')).getByText('0 closed')).toBeTruthy();
    goTo('Your progress');
    fireEvent.click(await screen.findByRole('button', { name: 'Open last shift report' }));
    expect(within(await screen.findByRole('dialog', { name: 'Shift report' })).getByText('Last shift')).toBeTruthy();
  });
});

describe('a secret', () => {
  it('announces once, and keeps the find', async () => {
    render(<SOCAnalystSim />);
    goTo('Alert queue');
    openTab('Investigate');
    fireEvent.change(screen.getByLabelText('Search query'), { target: { value: 'sudo su' } });
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText(/Secret found: Not in the sudoers file/)).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem(EGGS_KEY))).toEqual(['sudoers']);
  });
});

describe('the dashboard', () => {
  it('marks the current hour on the alert volume chart and colors the estate feed by severity', () => {
    render(<SOCAnalystSim />);
    goTo('Dashboard');

    // Current hour marked
    const chart = screen.getByRole('img', { name: /last bar is the current hour/ });
    const labels = [...chart.querySelectorAll('text')].map((t) => t.textContent.trim());
    expect(labels.slice(-2)).toEqual(['10AM', 'NOW']);

    // Severity badges
    const badges = screen.getAllByText(/^(low|medium)$/);
    expect(badges.length).toBeGreaterThan(0);
    for (const badge of badges) expect(badge.style.color).toContain(`--sev-${badge.textContent}`);
  });
});

describe('Fast Triage', () => {
  it('runs a full set of alerts to a graded review, and lets you go again', async () => {
    render(<SOCAnalystSim />);
    goTo('Fast triage');
    fireEvent.click(await screen.findByRole('button', { name: /Start run/ }));

    // Answer every card
    for (let i = 0; i < RUN_SIZE; i += 1) {
      expect(await screen.findByText(`Alert ${i + 1} of ${RUN_SIZE}`)).toBeTruthy();
      fireEvent.click(screen.getAllByRole('button', { name: /^1 / })[0]);
    }

    expect(await screen.findByText('Run review')).toBeTruthy();
    expect(screen.getByText(/^Grade [A-F]$/)).toBeTruthy();
    expect(screen.getByText('Traps fell for')).toBeTruthy();
    expect(screen.getByRole('button', { name: /New run/ })).toBeTruthy();
  });
});
