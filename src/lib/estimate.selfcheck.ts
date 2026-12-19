import assert from 'node:assert/strict';
import { estimate } from './estimate';
assert.deepEqual(estimate(0, 0), { crewDays: 0, crewSize: 4, trucks: 0 });
assert.deepEqual(estimate(2500, 40), { crewDays: 1, crewSize: 4, trucks: 1 });
assert.deepEqual(estimate(2501, 41), { crewDays: 2, crewSize: 4, trucks: 2 });
assert.deepEqual(estimate(-5, -5), { crewDays: 0, crewSize: 4, trucks: 0 });
console.log('estimate selfcheck ok');
