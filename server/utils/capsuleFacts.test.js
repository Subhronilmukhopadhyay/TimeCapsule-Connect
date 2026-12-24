import test from 'node:test';
import assert from 'node:assert/strict';
import { excerptOf, factsOf, filesIn, keyAfter, searchKeysOf, searchWords, sortKey } from './capsuleFacts.js';

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 11, 24);
const at = (days) => new Date(NOW + days * DAY);
const paragraph = (text) => ({ type: 'paragraph', children: [{ text }] });
const capsule = (props = {}) => ({ _id: 'c1', title: 'Goa trip', content: [paragraph('Sand')], inMaking: false, createdAt: at(-90), ...props });
const finds = (title, typed, place) => searchWords(typed).every((word) => searchKeysOf(title, place).includes(word));

test('long text is cut short', () => {
  const long = excerptOf([paragraph('word '.repeat(100))]);
  assert.ok(long.length <= 141 && long.endsWith('…'));
});

test('damaged content does not stop a save', () => {
  assert.doesNotThrow(() => factsOf(capsule({ content: [null, { type: 'paragraph', children: [null] }, { type: 'image' }] })));
});

test('search finds the beginnings of words, in any order, in the title and the place', () => {
  assert.ok(finds("Riya's Birthday party", 'birth'));
  assert.ok(finds("Riya's Birthday party", 'PARTY riya'));
  assert.ok(finds('Letter', 'victoria', 'Victoria Memorial, Kolkata'));
  assert.ok(finds('Letter', 'kolkata letter', 'Victoria Memorial, Kolkata'));
  assert.ok(!finds('Birthday', 'day'));
  assert.ok(!finds('Birthday', 'birthday goa'));
});

test('search works with accents, other scripts and long words', () => {
  assert.ok(finds('Café in Zürich', 'cafe zurich'));
  assert.ok(finds('আমার জন্মদিন', 'জন্ম'));
  assert.ok(finds('मेरी दिवाली', 'दिवाली'));
  assert.ok(finds('Incomprehensibilities', 'incomprehensible'));
});

test('a letter that is still being typed is ignored next to whole words', () => {
  assert.deepEqual(searchWords('goa t'), ['goa']);
  assert.deepEqual(searchWords('  ,, '), []);
});

test('files are found however their address is written', () => {
  const id = '1AbC-dEf_GhIjKlMn';
  const files = filesIn([
    { type: 'image', url: `https://drive.google.com/uc?id=${id}&export=download`, children: [{ text: '' }] },
    { type: 'paragraph', children: [{ type: 'link', url: `https://drive.google.com/file/d/${id}2/view`, children: [{ text: 'x' }] }] },
    paragraph('no file'),
  ]);
  assert.ok(files.includes(id) && files.includes(`${id}2`));
  assert.ok(!files.includes('file') && !files.includes('view'));
});

test('a draft is in no list for everyone', () => {
  const facts = factsOf(capsule({ inMaking: true }), NOW);
  assert.equal(facts.opens, undefined);
  assert.equal(facts.audience, undefined);
  assert.equal(facts.card.excerpt, 'Sand');
});

test('capsules sort by the moment they open, before or after now', () => {
  const past = factsOf(capsule({ locked: false, lockDate: at(-1) }), NOW).opens;
  const future = factsOf(capsule({ locked: true, lockDate: at(1) }), NOW).opens;
  assert.ok(past < keyAfter(NOW) && keyAfter(NOW) < future);
  assert.ok(sortKey(at(0), 'zz') < keyAfter(NOW), 'one that opens this very moment is open');
});

test('older capsules get what they are missing, and stay for everyone', () => {
  assert.equal(factsOf(capsule({ locked: false, lockDate: at(-1) }), NOW).audience, 'everyone');
  assert.equal(factsOf(capsule({ locked: true, lockDate: at(9), audience: 'invited' }), NOW).audience, 'invited');
  assert.equal(factsOf(capsule({ locked: false }), NOW).opens, sortKey(at(-90), 'c1'), 'open without a date');
  assert.equal(factsOf(capsule({ locked: true }), NOW).opens, undefined, 'locked for good');
});

test('only a capsule with a place is on the map', () => {
  assert.equal(factsOf(capsule(), NOW).cells, undefined);
  assert.equal(factsOf(capsule({ coordinates: { type: 'Point', coordinates: [88.34, 22.54] } }), NOW).cells.length, 2);
});
