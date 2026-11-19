import test from 'node:test';
import assert from 'node:assert/strict';
import { createPersistQueue } from '../utils/persistQueue.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

test('يدمج التغييرات السريعة في كتابة واحدة لأحدث قيمة', async () => {
  const writes = [];
  const q = createPersistQueue({ write: async (v) => { writes.push(v); }, delay: 20 });
  q.schedule(1); q.schedule(2); q.schedule(3);
  await sleep(80);
  assert.deepEqual(writes, [3]);
  assert.equal(q.getStatus().state, 'saved');
  assert.ok(q.getStatus().lastSavedAt);
});

test('لا تتداخل كتابتان أبداً', async () => {
  let active = 0; let maxActive = 0; const writes = [];
  const q = createPersistQueue({ write: async (v) => { active++; maxActive = Math.max(maxActive, active); await sleep(30); writes.push(v); active--; }, delay: 5 });
  q.schedule('a'); await sleep(15); q.schedule('b'); await sleep(15); q.schedule('c');
  await q.flushNow(); await sleep(120);
  assert.equal(maxActive, 1);
  assert.equal(writes[writes.length - 1], 'c');
});

test('يعيد المحاولة ثم ينجح', async () => {
  let tries = 0;
  const q = createPersistQueue({ write: async () => { tries++; if (tries < 3) throw new Error('fail'); }, delay: 5, retries: 2, retryDelay: 5 });
  q.schedule('x'); await sleep(80);
  assert.equal(tries, 3);
  assert.equal(q.getStatus().state, 'saved');
});

test('يُبلغ بالفشل بعد انتهاء المحاولات، ثم ينجح عند إعادة المحاولة', async () => {
  let fail = true; const statuses = [];
  const q = createPersistQueue({ write: async () => { if (fail) throw new Error('disk'); }, delay: 5, retries: 1, retryDelay: 5, onStatus: (s) => statuses.push(s.state) });
  q.schedule('x'); await sleep(60);
  assert.equal(q.getStatus().state, 'error');
  fail = false; await q.flushNow();
  assert.equal(q.getStatus().state, 'saved');
  assert.ok(statuses.includes('error'));
});

test('flushNow يحفظ فوراً دون انتظار المهلة', async () => {
  const writes = [];
  const q = createPersistQueue({ write: async (v) => { writes.push(v); }, delay: 10000 });
  q.schedule('now'); await q.flushNow();
  assert.deepEqual(writes, ['now']);
});
