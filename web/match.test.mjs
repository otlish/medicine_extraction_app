// node --test web/match.test.mjs
import test from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { match } from './match.js';
const medicines = JSON.parse(readFileSync(new URL('medicines.json', import.meta.url)));
const names = text => match(text, medicines).map(m => m.name);
test('finds a name, also with one wrong letter', () => {
  assert.deepEqual(names('Esomeprazole Tablets 40mg'), ['Esomeprazole']);
  assert.deepEqual(names('Paracetamol 500mg'), ['Acetaminophen (paracetamol)', 'Paracetamol']);
  assert.deepEqual(names('Pantoprazol Sodium'), ['Pantoprazole']);
});
test('does not turn one medicine into another', () => {
  for (const m of medicines) assert.ok(names(m.name).includes(m.name), m.name);
  assert.ok(!names('Prednisolone').includes('Prednisone'));
  assert.ok(!names('Esomeprazole').includes('Omeprazole'));
  assert.deepEqual(names('sodium tablets store below 30 protect from light'), []);
});
