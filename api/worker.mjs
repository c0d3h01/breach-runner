const headers = { 'Cache-Control': 'no-store' };
const reply = (data, status = 200) => Response.json(data, { status, headers });
const hex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');

async function digest(key) {
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key))));
}

export default {
  async fetch(request, { DB }) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/register' && request.method === 'POST') {
      const key = hex(crypto.getRandomValues(new Uint8Array(24)));
      await DB.prepare('INSERT INTO players (digest) VALUES (?)')
        .bind(await digest(key))
        .run();
      return reply({ key }, 201);
    }
    if (pathname !== '/api/records') return reply(null, 404);
    const key = request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{48})$/)?.[1];
    if (!key) return reply(null, 401);
    const player = await digest(key);
    if (!(await DB.prepare('SELECT 1 FROM players WHERE digest = ?').bind(player).first())) {
      return reply(null, 401);
    }
    if (request.method === 'GET') {
      const { results } = await DB.prepare(
        'SELECT mission, points FROM records WHERE player = ? ORDER BY mission'
      )
        .bind(player)
        .all();
      return reply(results);
    }
    if (request.method !== 'PUT') return reply(null, 405);
    if (Number(request.headers.get('Content-Length')) > 256) return reply(null, 413);
    const { mission, points } = (await request.json().catch(() => null)) ?? {};
    if (
      !Number.isInteger(mission) ||
      mission < 0 ||
      mission >= 130 ||
      !Number.isInteger(points) ||
      points < 0 ||
      points > 1000000
    )
      return reply(null, 400);
    await DB.prepare(
      `
      INSERT INTO records (player, mission, points) VALUES (?, ?, ?)
      ON CONFLICT (player, mission) DO UPDATE SET points = excluded.points
      WHERE excluded.points > records.points
    `
    )
      .bind(player, mission, points)
      .run();
    return reply({ saved: true });
  },
};
