const booths = new Set(['clothes','hangul','games','slime','cookies']);
const response = (data, status = 200) => Response.json(data, {status, headers:{'Cache-Control':'no-store'}});
const fail = (error, status) => response({error}, status);

async function limit(db, key, max, seconds) {
  const now = Math.floor(Date.now() / 1000);
  const slot = Math.floor(now / seconds);
  const {count} = await db.prepare(
    'INSERT INTO attempts(bucket,count,expires) VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1 RETURNING count'
  ).bind(key + ':' + slot, (slot + 1) * seconds).first();
  if (count === 1) await db.prepare('DELETE FROM attempts WHERE expires < ?').bind(now).run();
  return count <= max;
}

async function matches(a, b) {
  const bytes = value => crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  const [x, y] = (await Promise.all([bytes(a), bytes(b)])).map(hash => new Uint8Array(hash));
  return x.reduce((diff, byte, i) => diff | (byte ^ y[i]), 0) === 0;
}

export async function api(request, env, path) {
  const db = env.DB;
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (request.method === 'POST' && (request.headers.get('Origin') !== new URL(request.url).origin ||
      !request.headers.get('Content-Type')?.includes('application/json'))) return fail('request',403);
  if (path === '/api/card' && request.method === 'POST') {
    if (!await limit(db, 'new:' + ip, 240, 600)) return fail('limit',429);
    const id = crypto.randomUUID();
    await db.prepare('INSERT INTO cards(id,created_at) VALUES (?,?)').bind(id, Date.now()).run();
    return response({id, stamps:[]},201);
  }
  const id = request.headers.get('Authorization')?.replace(/^Bearer /,'');
  if (!id || !/^[0-9a-f-]{36}$/.test(id)) return fail('missing',404);
  if (!await db.prepare('SELECT id FROM cards WHERE id=?').bind(id).first()) return fail('missing',404);
  if (request.method === 'POST' && path === '/api/stamp') {
    if (!env.STAFF_CODES) return fail('setup',503);
    const {booth, pin} = await request.json().catch(() => ({})) || {};
    if (!booths.has(booth) || typeof pin !== 'string' || !/^\d{6,12}$/.test(pin)) return fail('pin',400);
    if (await db.prepare('SELECT booth FROM stamps WHERE card_id=? AND booth=?').bind(id,booth).first()) {
      return getStamps(db,id);
    }
    if (!await limit(db,'stamp:card:'+id,15,300) || !await limit(db,'stamp:ip:'+ip,500,300)) return fail('limit',429);
    const codes = JSON.parse(env.STAFF_CODES);
    const expected = codes[booth] || codes.all;
    if (!expected || !await matches(pin, expected)) return fail('pin',403);
    await db.prepare('INSERT INTO stamps(card_id,booth,stamped_at) VALUES (?,?,?) ON CONFLICT(card_id,booth) DO NOTHING').bind(id,booth,Date.now()).run();
    return getStamps(db,id);
  }
  if (request.method === 'GET' && path === '/api/card') return getStamps(db,id);
  return fail('request',404);
}

async function getStamps(db,id) {
  const {results} = await db.prepare('SELECT booth FROM stamps WHERE card_id=? ORDER BY stamped_at').bind(id).all();
  return response({id,stamps:results.map(row=>row.booth)});
}
