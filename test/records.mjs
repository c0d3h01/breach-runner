import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../api/worker.mjs';

test('registration, access control and best-score persistence', async () => {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../api/migrations/0001_records.sql', import.meta.url), 'utf8'));
  const DB = {
    prepare(sql) {
      const query = db.prepare(sql);
      return {
        bind: (...args) => ({
          first: () => query.get(...args),
          all: () => ({ results: query.all(...args) }),
          run: () => query.run(...args),
        }),
      };
    },
  };
  const call = (method, key, body) =>
    worker.fetch(
      new Request('https://game.test/api/' + (method === 'POST' ? 'register' : 'records'), {
        method,
        headers: { Authorization: 'Bearer ' + key },
        body: JSON.stringify(body),
      }),
      { DB }
    );
  const { key } = await (await call('POST')).json();
  assert.match(key, /^[a-f0-9]{48}$/);
  assert.notEqual(db.prepare('SELECT digest FROM players').get().digest, key);
  assert.equal((await call('GET', 'a'.repeat(48))).status, 401);
  assert.equal((await call('PUT', key, { mission: 130, points: 20 })).status, 400);
  for (const points of [99, 100, 23]) {
    assert.equal((await call('PUT', key, { mission: 1, points })).status, 200);
  }
  assert.deepEqual(await (await call('GET', key)).json(), [{ mission: 1, points: 100 }]);
  const other = await (await call('POST')).json();
  assert.deepEqual(await (await call('GET', other.key)).json(), []);
  db.close();
});
