import assert from 'node:assert/strict';
import { MOCK_PROSPECTS } from './mock';
import { checkedLabel, isFresh, reportBad, visibleRows } from './fresh';
const DAY = 86_400_000;
const now = 1_800_000_000_000;
const p = { ...MOCK_PROSPECTS[0], checkedAtMs: now };
assert.equal(checkedLabel(now - 3_600_000, now), 'checked today');
assert.equal(checkedLabel(now - DAY, now), 'checked 1 day ago');
assert.equal(checkedLabel(now - 2 * DAY, now), 'checked 2 days ago');
assert.equal(checkedLabel(now + DAY, now), 'checked today'); // clock skew
assert.equal(isFresh(p, now), true);
assert.equal(isFresh({ ...p, checkedAtMs: now - 15 * DAY }, now), false);
assert.equal(isFresh(reportBad(p), now), false);
assert.equal(visibleRows([p, { ...p, id: 'x', checkedAtMs: now - 30 * DAY }], now).length, 1);
console.log('fresh selfcheck ok');
