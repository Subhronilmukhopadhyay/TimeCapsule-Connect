import test from 'node:test';
import assert from 'node:assert/strict';
import { createMediaCleanup, driveId, driveIdsIn } from './mediaCleanup.js';

const url = (id) => `https://drive.google.com/uc?id=${id}&export=download`;
const image = (id) => ({ type: 'image', url: url(id), children: [{ text: '' }] });

/** Capsules, Drive and the queue, all in memory. */
const setup = () => {
  const world = { capsules: {}, trash: new Set(), queue: new Map(), broken: false };
  const media = createMediaCleanup({
    isUsed: async (id) => Object.values(world.capsules).some((content) => driveIdsIn(content).has(id)),
    setTrashed: async (id, trashed) => {
      if (world.broken) throw new Error('Drive is down');
      world.trash[trashed ? 'add' : 'delete'](id);
    },
    queue: {
      put: async (id, dueAt) => world.queue.set(id, dueAt),
      remove: async (id) => world.queue.delete(id),
      due: async (now) => [...world.queue].filter(([, dueAt]) => dueAt <= now).map(([id]) => id),
    },
  });
  const save = (name, content) => {
    const before = world.capsules[name];
    world.capsules[name] = content;
    return media.contentChanged(before, content);
  };
  return { world, media, save };
};

test('reads the id only from Google Drive addresses', () => {
  assert.equal(driveId(url('a-B_1')), 'a-B_1');
  assert.equal(driveId('https://drive.google.com/file/d/a-B_1/view'), 'a-B_1');
  assert.equal(driveId('https://example.com/?id=a'), null);
  assert.equal(driveId('blob:http://localhost/1'), null);
  assert.equal(driveId(undefined), null);
});

test('finds media inside other blocks, but not links', () => {
  const link = { type: 'link', url: url('linked'), children: [{ text: 'x' }] };
  const content = [{ type: 'quote', children: [image('a')] }, { type: 'paragraph', children: [link] }];
  assert.deepEqual([...driveIdsIn(content)], ['a']);
});

test('a removed picture goes to the trash, and undo brings it back', async () => {
  const { world, save } = setup();
  await save('one', [image('a'), image('b')]);
  await save('one', [image('b')]);
  assert.deepEqual([...world.trash], ['a']);
  await save('one', [image('a'), image('b')]);
  assert.deepEqual([...world.trash], []);
  assert.equal(world.queue.size, 0);
});

test('removing and undoing at once ends with the picture kept', async () => {
  const { world, save } = setup();
  await save('one', [image('a')]);
  await Promise.all([save('one', []), save('one', [image('a')])]);
  assert.deepEqual([...world.trash], []);
});

test('a picture that is still used elsewhere stays', async () => {
  const { world, save } = setup();
  await save('one', [image('a'), image('a')]);
  await save('two', [image('a')]);
  await save('one', [image('a')]);
  await save('one', []);
  assert.deepEqual([...world.trash], []);
  await save('two', []);
  assert.deepEqual([...world.trash], ['a']);
});

test('is tried again when Drive could not be reached', async () => {
  const { world, media, save } = setup();
  await save('one', [image('a')]);
  world.broken = true;
  await save('one', []);
  assert.deepEqual([...world.trash], []);
  world.broken = false;
  await media.sweep();
  assert.deepEqual([...world.trash], ['a']);
  assert.equal(world.queue.size, 0);
});

test('files of capsules that are about to be deleted go to the trash once those are gone', async () => {
  const { world, media, save } = setup();
  await save('mine', [image('a'), image('shared')]);
  await save('also mine', [image('b')]);
  await save('not mine', [image('shared')]);
  for (const name of ['mine', 'also mine']) await media.aboutToDelete(world.capsules[name]);
  await media.sweep();
  assert.deepEqual([...world.trash], [], 'nothing happens while they are still there');

  delete world.capsules.mine;
  delete world.capsules['also mine'];
  for (const id of world.queue.keys()) world.queue.set(id, new Date(0));
  await media.sweep();
  assert.deepEqual([...world.trash].sort(), ['a', 'b'], 'a file somebody else uses stays');
  assert.equal(world.queue.size, 0);
});

test('files stay when deleting the capsules did not work', async () => {
  const { world, media, save } = setup();
  await save('mine', [image('a')]);
  await media.aboutToDelete(world.capsules.mine);
  world.queue.set('a', new Date(0));
  await media.sweep();
  assert.deepEqual([...world.trash], []);
});

test('an upload that is never saved goes to the trash later, not right away', async () => {
  const { world, media } = setup();
  await media.uploaded(url('a'));
  await media.sweep();
  assert.deepEqual([...world.trash], []);
  world.queue.set('a', new Date(0));
  await media.sweep();
  assert.deepEqual([...world.trash], ['a']);
});
