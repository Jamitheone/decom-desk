// Decom Desk free-tier PWA. Vanilla DOM over the app's own pure logic (web/lib/decom.js,
// esbuild-bundled from ../src/lib). Free plan: 10 fresh prospects a day. Offline, no network.
import {
  STAGES, PLAN_TABLE, DAILY_CAP_MESSAGE, estimate,
  emptyState, dealToday, visibleIds, atDailyCap,
  telLink, mailLink, MOCK_PROSPECTS, MOCK_JOBS, MOCK_NOW,
} from './lib/decom.js';

const PLAN = 'free';                         // this build is the free tier
const main = document.getElementById('main');
const ids = MOCK_PROSPECTS.map(p => p.id);
const byId = Object.fromEntries(MOCK_PROSPECTS.map(p => [p.id, p]));

// ---- persistence (localStorage; pure logic owns the shape) ----
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

let list = dealToday(load('decom.list', emptyState()), ids, PLAN, Date.now());
save('decom.list', list);
let done = load('decom.jobs', {});           // jobId -> boolean (job "finished" tick)

// ---- freshness (relative to the sample's own "now" so demo data reads naturally) ----
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
function ago(ms) {
  const d = Math.floor((MOCK_NOW - ms) / 86400000);
  return d <= 0 ? 'checked today' : d === 1 ? 'checked 1 day ago' : `checked ${d} days ago`;
}

function prospectCard(p) {
  const stageCls = p.stage === 'won' ? 'won' : 'stage';
  const stale = (MOCK_NOW - p.checkedAtMs) > 3 * 86400000;
  return `<div class="card">
    <div class="co">${esc(p.company)}</div>
    <div class="who">${esc(p.contact)} &middot; ${esc(p.role)} &middot; ${esc(p.metro)}</div>
    <div class="row">
      <span class="tag ${stageCls}">${esc(p.stageName || p.stage)}</span>
      <span class="tag">${esc(p.trigger.replace('-', ' '))}</span>
      <span class="tag">${esc(p.source)}</span>
    </div>
    <div class="fresh${stale ? ' stale' : ''}">${ago(p.checkedAtMs)}</div>
    <div class="acts">
      <a href="${telLink(p.phone)}">Call</a>
      <a href="${mailLink(p.email, 'Office decommissioning')}">Email</a>
    </div>
  </div>`;
}

function jobCard(j) {
  const e = estimate(j.squareFeet, j.workstations);
  const fin = !!done[j.id];
  return `<div class="card">
    <div class="co">${esc(j.name)}</div>
    <div class="who">${j.squareFeet.toLocaleString()} sq ft &middot; ${j.workstations} workstations &middot; ${esc(j.start)} to ${esc(j.end)}</div>
    <div class="row">
      ${j.freightElevator ? '<span class="tag">freight elevator</span>' : ''}
      ${j.dock ? '<span class="tag">loading dock</span>' : ''}
      <span class="tag">${j.floors} floor${j.floors > 1 ? 's' : ''}</span>
    </div>
    <div class="est"><b>${e.crewDays}</b> crew-day${e.crewDays > 1 ? 's' : ''}, crew of <b>${e.crewSize}</b>, <b>${e.trucks}</b> truck${e.trucks > 1 ? 's' : ''}</div>
    <label class="chk"><input type="checkbox" data-job="${j.id}"${fin ? ' checked' : ''}> marked complete</label>
  </div>`;
}

function render(view) {
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.v === view));
  let html = '';
  if (view === 'jobs') {
    html = MOCK_JOBS.map(jobCard).join('') || '<div class="empty">No jobs yet.</div>';
  } else if (view === 'prospects') {
    const seen = visibleIds(list, ids, PLAN).map(id => byId[id]);
    html = (seen.length ? seen : [])
      .sort((a, b) => STAGES.indexOf(a.stage) - STAGES.indexOf(b.stage))
      .map(prospectCard).join('')
      || '<div class="empty">Open Today to unlock your first rows.</div>';
  } else { // today
    const today = list.todayIds.map(id => byId[id]);
    const cap = atDailyCap(list, PLAN)
      ? `<div class="cap">${DAILY_CAP_MESSAGE}</div>` : '';
    html = cap + (today.map(prospectCard).join('') || '<div class="empty">No new rows today.</div>');
  }
  main.innerHTML = html;
}

main.addEventListener('change', e => {
  const id = e.target.dataset?.job;
  if (!id) return;
  done[id] = e.target.checked;
  save('decom.jobs', done);
});
document.querySelector('nav').addEventListener('click', e => {
  if (e.target.dataset.v) render(e.target.dataset.v);
});
render('today');

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
