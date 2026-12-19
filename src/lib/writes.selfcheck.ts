import assert from 'node:assert/strict';
import { NOTE_MAX, cleanNote, noteRequest, stageRequest, writeError } from './writes';

assert.equal(cleanNote('  hi  '), 'hi');
assert.equal(cleanNote('   '), null);
assert.equal(cleanNote(''), null);
assert.equal(cleanNote('x'.repeat(NOTE_MAX + 1)), null);
assert.equal(cleanNote('x'.repeat(NOTE_MAX))?.length, NOTE_MAX);
assert.deepEqual(noteRequest('o1', ' call back '), { path: '/api/note', body: { id: 'o1', text: 'call back' } });
assert.equal(noteRequest('o1', ''), null);
const opts = [{ id: 's1', name: 'New' }, { id: 's2', name: 'Won' }];
assert.deepEqual(stageRequest('o1', 's2', opts), { path: '/api/stage', body: { id: 'o1', stageId: 's2' } });
assert.equal(stageRequest('o1', 'zzz', opts), null);
assert.equal(stageRequest('o1', 's1', []), null);
for (const s of [400, 401, 403, 404, 502, 500]) assert.ok(writeError(s).length > 10 && !writeError(s).includes('—'), String(s));
console.log('writes selfcheck ok');
