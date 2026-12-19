import assert from 'node:assert/strict';
import { dealToday, emptyState, visibleIds } from './dailyList';
const ids = Array.from({ length: 25 }, (_, i) => `r${i}`);
const t0 = new Date(2026, 10, 10, 9, 0).getTime();
const next = new Date(2026, 10, 11, 0, 5).getTime();

let s = dealToday(emptyState(), ids, 'free', t0);
assert.equal(s.todayIds.length, 10, '10 on day one');
// same day again, and after a restart (JSON round trip): nothing extra
const again = dealToday(JSON.parse(JSON.stringify(s)), ids, 'free', t0 + 3_600_000);
assert.deepEqual(again.todayIds, s.todayIds);
assert.equal(again.unlocked.length, 10);
// clock set backwards gives nothing extra, even across a "new day" in the past
const back = dealToday(again, ids, 'free', t0 - 3 * 86_400_000);
assert.equal(back.unlocked.length, 10);
// next local midnight: 10 new, never a repeat
const d2 = dealToday(back, ids, 'free', next);
assert.equal(d2.todayIds.length, 10);
assert.equal(new Set(d2.unlocked).size, 20);
// day 3 runs out: only 5 left
const d3 = dealToday(d2, ids, 'free', next + 86_400_000);
assert.equal(d3.todayIds.length, 5);
// unlocked rows stay visible, locked do not
assert.equal(visibleIds(d3, ids, 'free').length, 25);
assert.equal(visibleIds(dealToday(emptyState(), ids, 'free', t0), ids, 'free').length, 10);
// unlimited sees everything
assert.equal(visibleIds(emptyState(), ids, 'unlimited').length, 25);
assert.equal(dealToday(emptyState(), ids, 'staley-os', t0).unlocked.length, 25);
console.log('dailyList selfcheck ok');
