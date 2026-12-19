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
let mine = load('decom.mine', []);           // the user's own prospects: always visible, never daily-capped
let myjobs = load('decom.myjobs', []);       // the user's own jobs: real crew/truck estimate, deletable

// ponytail: mirrors the Prospect.trigger union in src/lib/types.ts; build_web.sh asserts they match
const TRIGGERS = ['move', 'lease-end', 'closure', 'consolidation'];

// ---- freshness (relative to the sample's own "now" so demo data reads naturally) ----
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
function ago(ms) {
  const d = Math.floor((MOCK_NOW - ms) / 86400000);
  return d <= 0 ? 'checked today' : d === 1 ? 'checked 1 day ago' : `checked ${d} days ago`;
}

function prospectCard(p, mineRow) {
  const stageCls = p.stage === 'won' ? 'won' : 'stage';
  const stale = (MOCK_NOW - p.checkedAtMs) > 3 * 86400000;
  const who = [p.contact, p.role, p.metro].map(esc).filter(Boolean).join(' &middot; ');
  const acts = [
    p.phone ? `<a href="${telLink(p.phone)}">Call</a>` : '',
    p.email ? `<a href="${mailLink(p.email, 'Office decommissioning')}">Email</a>` : '',
  ].join('');
  return `<div class="card">
    <div class="co">${esc(p.company)}</div>
    ${who ? `<div class="who">${who}</div>` : ''}
    <div class="row">
      <span class="tag ${stageCls}">${esc(p.stageName || p.stage)}</span>
      <span class="tag">${esc(p.trigger.replace('-', ' '))}</span>
      <span class="tag">${esc(p.source)}</span>
      ${mineRow ? `<span class="tag mine">yours</span><button class="del" data-del="${esc(p.id)}" title="Remove">&times;</button>` : ''}
    </div>
    <div class="fresh${stale ? ' stale' : ''}">${ago(p.checkedAtMs)}</div>
    ${acts ? `<div class="acts">${acts}</div>` : ''}
  </div>`;
}

function jobCard(j, mineRow) {
  const e = estimate(j.squareFeet, j.workstations);
  const fin = !!done[j.id];
  const when = (j.start && j.end) ? ` &middot; ${esc(j.start)} to ${esc(j.end)}` : '';
  return `<div class="card">
    <div class="co">${esc(j.name)}</div>
    <div class="who">${j.squareFeet.toLocaleString()} sq ft &middot; ${j.workstations} workstations${when}</div>
    <div class="row">
      ${j.freightElevator ? '<span class="tag">freight elevator</span>' : ''}
      ${j.dock ? '<span class="tag">loading dock</span>' : ''}
      <span class="tag">${j.floors} floor${j.floors > 1 ? 's' : ''}</span>
      ${mineRow ? `<span class="tag mine">yours</span><button class="del" data-deljob="${esc(j.id)}" title="Remove">&times;</button>` : ''}
    </div>
    <div class="est"><b>${e.crewDays}</b> crew-day${e.crewDays > 1 ? 's' : ''}, crew of <b>${e.crewSize}</b>, <b>${e.trucks}</b> truck${e.trucks > 1 ? 's' : ''}</div>
    <label class="chk"><input type="checkbox" data-job="${esc(j.id)}"${fin ? ' checked' : ''}> marked complete</label>
  </div>`;
}

function render(view) {
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.v === view));
  let html = '';
  if (view === 'jobs') {
    const mineHtml = myjobs.map(j => jobCard(j, true)).join('');
    const sampleHtml = MOCK_JOBS.map(j => jobCard(j)).join('');
    html = '<button class="addbar" data-add="job">+ Add a job to estimate</button>' + mineHtml + sampleHtml;
  } else if (view === 'prospects') {
    const seen = visibleIds(list, ids, PLAN).map(id => byId[id])
      .sort((a, b) => STAGES.indexOf(a.stage) - STAGES.indexOf(b.stage));
    const mineHtml = mine.map(p => prospectCard(p, true)).join('');
    const sampleHtml = seen.map(p => prospectCard(p)).join('');
    const empty = (mine.length || sampleHtml) ? '' : '<div class="empty">Add your own above, or open Today to unlock sample rows.</div>';
    html = '<button class="addbar" data-add="prospect">+ Add your own prospect</button>' + mineHtml + sampleHtml + empty;
  } else { // today
    const today = list.todayIds.map(id => byId[id]);
    const cap = atDailyCap(list, PLAN)
      ? `<div class="cap">${DAILY_CAP_MESSAGE}</div>` : '';
    html = cap + (today.map(p => prospectCard(p)).join('') || '<div class="empty">No new rows today.</div>');
  }
  main.innerHTML = html;
}

// ---- add-your-own prospect (native <dialog>, stored in decom.mine) ----
const dlg = document.getElementById('add');
const form = dlg.querySelector('form');
form.stage.innerHTML = STAGES.map(s => `<option value="${s}">${s}</option>`).join('');
form.trigger.innerHTML = TRIGGERS.map(t => `<option value="${t}">${t.replace('-', ' ')}</option>`).join('');

form.addEventListener('submit', e => {
  if (e.submitter?.value === 'save' && form.company.value.trim()) {
    const now = Date.now();
    mine = [{
      id: 'u' + now.toString(36),
      company: form.company.value.trim(),
      contact: form.contact.value.trim(),
      role: form.role.value.trim(),
      phone: form.phone.value.trim(),
      email: form.email.value.trim(),
      stage: form.stage.value,
      source: 'added by you',
      trigger: form.trigger.value,
      metro: form.metro.value.trim(),
      checkedAtMs: now,
      lastTouchMs: null,
      notes: [],
    }, ...mine];
    save('decom.mine', mine);
  }
  form.reset();
  render('prospects');
});

// ---- add-your-own job (native <dialog>, real estimate, stored in decom.myjobs) ----
const jobDlg = document.getElementById('addjob');
const jobForm = jobDlg.querySelector('form');
jobForm.addEventListener('submit', e => {
  if (e.submitter?.value === 'save' && jobForm.name.value.trim() && +jobForm.squareFeet.value > 0 && +jobForm.workstations.value > 0) {
    myjobs = [{
      id: 'uj' + Date.now().toString(36),
      name: jobForm.name.value.trim(),
      squareFeet: +jobForm.squareFeet.value,
      workstations: +jobForm.workstations.value,
      floors: Math.max(1, +jobForm.floors.value || 1),
      freightElevator: jobForm.freightElevator.checked,
      dock: jobForm.dock.checked,
      start: jobForm.start.value,
      end: jobForm.end.value,
      done: {},
    }, ...myjobs];
    save('decom.myjobs', myjobs);
  }
  jobForm.reset();
  render('jobs');
});

main.addEventListener('change', e => {
  const id = e.target.dataset?.job;
  if (!id) return;
  done[id] = e.target.checked;
  save('decom.jobs', done);
});
main.addEventListener('click', e => {
  const add = e.target.dataset.add;
  if (add === 'job') return jobDlg.showModal();
  if (add === 'prospect') return dlg.showModal();
  const del = e.target.dataset.del;
  if (del) { mine = mine.filter(p => p.id !== del); save('decom.mine', mine); return render('prospects'); }
  const dj = e.target.dataset.deljob;
  if (dj) { myjobs = myjobs.filter(j => j.id !== dj); save('decom.myjobs', myjobs); render('jobs'); }
});
document.querySelector('nav').addEventListener('click', e => {
  if (e.target.dataset.v) render(e.target.dataset.v);
});
render('today');

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
