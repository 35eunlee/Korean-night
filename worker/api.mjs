const booths = new Set(['clothes','hangul','games','slime','cookies']);
const staffCodePattern = /^\d{6,12}$/;
const response = (data, status = 200) => Response.json(data, {status, headers:{'Cache-Control':'no-store'}});
const fail = (error, status) => response({error}, status);

function limit(sql, key, max, seconds) {
  const now = Math.floor(Date.now() / 1000);
  const slot = Math.floor(now / seconds);
  const {count} = sql.exec(
    'INSERT INTO attempts(bucket,count,expires) VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1 RETURNING count',
    key + ':' + slot, (slot + 1) * seconds
  ).one();
  if (count === 1) sql.exec('DELETE FROM attempts WHERE expires < ?', now);
  return count <= max;
}

async function matches(a, b) {
  const bytes = value => crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  const [x, y] = (await Promise.all([bytes(a), bytes(b)])).map(hash => new Uint8Array(hash));
  return x.reduce((diff, byte, i) => diff | (byte ^ y[i]), 0) === 0;
}

export async function api(request, sql, staffCodes) {
  const url = new URL(request.url);
  const path = url.pathname;
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (request.method === 'POST' && (request.headers.get('Origin') !== url.origin ||
      !request.headers.get('Content-Type')?.includes('application/json'))) return fail('request',403);
  if (path === '/api/card' && request.method === 'POST') {
    if (!limit(sql, 'new:' + ip, 240, 600)) return fail('limit',429);
    const id = crypto.randomUUID();
    sql.exec('INSERT INTO cards(id,created_at) VALUES (?,?)', id, Date.now());
    return response({id, stamps:[]},201);
  }
  const id = request.headers.get('Authorization')?.replace(/^Bearer /,'');
  if (!id || !/^[0-9a-f-]{36}$/.test(id)) return fail('missing',404);
  if (!sql.exec('SELECT id FROM cards WHERE id=?', id).toArray().length) return fail('missing',404);
  if (request.method === 'POST' && path === '/api/stamp') {
    if (!staffCodes) return fail('setup',503);
    const {booth, pin} = await request.json().catch(() => ({})) || {};
    if (!booths.has(booth) || typeof pin !== 'string' || !staffCodePattern.test(pin)) return fail('pin',400);
    if (sql.exec('SELECT booth FROM stamps WHERE card_id=? AND booth=?', id, booth).toArray().length) {
      return getStamps(sql,id);
    }
    if (!limit(sql,'stamp:card:'+id,15,300) || !limit(sql,'stamp:ip:'+ip,500,300)) return fail('limit',429);
    let codes;
    try {
      codes = staffCodePattern.test(staffCodes) ? {all: staffCodes} : JSON.parse(staffCodes);
    } catch {
      return fail('setup',503);
    }
    const expected = codes?.[booth] || codes?.all;
    if (typeof expected !== 'string' || !await matches(pin, expected)) return fail('pin',403);
    sql.exec(
      'INSERT INTO stamps(card_id,booth,stamped_at) VALUES (?,?,?) ON CONFLICT(card_id,booth) DO NOTHING',
      id, booth, Date.now()
    );
    return getStamps(sql,id);
  }
  if (request.method === 'GET' && path === '/api/card') return getStamps(sql,id);
  return fail('request',404);
}

function getStamps(sql,id) {
  const stamps = sql.exec('SELECT booth FROM stamps WHERE card_id=? ORDER BY stamped_at', id).toArray();
  return response({id,stamps:stamps.map(row=>row.booth)});
}
