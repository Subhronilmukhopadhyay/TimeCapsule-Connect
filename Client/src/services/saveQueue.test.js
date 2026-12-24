import test from 'node:test';
import assert from 'node:assert/strict';
import { createSaveQueue } from './saveQueue.js';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const setup = (options = {}) => {
  const doc = { text: '', stored: null, saves: 0, fail: null };
  const statuses = [];
  const queue = createSaveQueue({
    save: async () => {
      doc.saves += 1;
      const text = doc.text;
      await wait(20);
      if (doc.fail) throw doc.fail;
      doc.stored = text;
    },
    onStatus: ({ state }) => statuses.push(state),
    quietMs: 20,
    maxMs: 60,
    retryMs: [20],
    ...options,
  });
  const type = (text) => {
    doc.text += text;
    queue.changed();
  };
  return { doc, statuses, queue, type };
};

test('several quick changes are saved once', async () => {
  const { doc, queue, type } = setup();
  type('a');
  type('b');
  type('c');
  await wait(80);
  assert.equal(doc.stored, 'abc');
  assert.equal(doc.saves, 1);
  assert.equal(queue.hasUnsaved(), false);
});

test('text typed during a save is saved too, and not reported as saved before that', async () => {
  const { doc, statuses, queue, type } = setup();
  type('a');
  await wait(30); // the first save is now running
  type('b');
  await wait(15);
  assert.equal(queue.hasUnsaved(), true);
  assert.equal(statuses.at(-1), 'unsaved');
  await wait(80);
  assert.equal(doc.stored, 'ab');
  assert.equal(statuses.at(-1), 'saved');
});

test('someone who never stops typing is still saved regularly', async () => {
  const { doc, type } = setup();
  for (let i = 0; i < 15; i += 1) {
    type('x');
    await wait(10);
  }
  assert.ok(doc.saves >= 1);
});

test('a failed save is reported and repeated until it works', async () => {
  const { doc, statuses, type } = setup();
  doc.fail = new Error('offline');
  type('a');
  await wait(100);
  assert.ok(doc.saves >= 2);
  assert.equal(statuses.at(-1) === 'saved', false);
  doc.fail = null;
  await wait(80);
  assert.equal(doc.stored, 'a');
  assert.equal(statuses.at(-1), 'saved');
});

test('a final failure stops saving until it is resolved', async () => {
  const { doc, queue, type } = setup();
  doc.fail = Object.assign(new Error('changed elsewhere'), { final: true });
  type('a');
  await wait(60);
  type('b');
  await wait(60);
  assert.equal(doc.saves, 1);
  doc.fail = null;
  assert.equal(await queue.retry(), true);
  assert.equal(doc.stored, 'ab');
});

test('flush saves at once, including what is typed meanwhile', async () => {
  const { doc, queue, type } = setup({ quietMs: 5000, maxMs: 9000 });
  type('a');
  const flushed = queue.flush();
  type('b');
  assert.equal(await flushed, true);
  assert.equal(doc.stored, 'ab');
  doc.fail = new Error('offline');
  type('c');
  assert.equal(await queue.flush(), false);
  queue.stop();
});
