// Content CRUD (doctors, services, facilities, news, beds).
//   GET    /api/content?type=doctors              public list (&all=1 also returns unpublished news, admin only)
//   POST   /api/content?type=doctors   {item}     create (admin)
//   PUT    /api/content?type=doctors&id=x {item}  update (admin)
//   DELETE /api/content?type=doctors&id=x         delete (admin)
//   POST   /api/content?type=doctors&action=reorder {ids:[...]}  save order (admin)
import { randomBytes } from 'node:crypto';
import { currentUser, requireAuth } from '../server/auth.js';
import { isContentType, insertStatement, normalize, rowToItem, updateStatement } from '../server/content.js';
import { HttpError, query, transaction } from '../server/db.js';
import { handle, json, nowIso, readJson } from '../server/http.js';

export default handle(async (request) => {
  const url = new URL(request.url);
  const type = url.searchParams.get('type') ?? '';
  if (!isContentType(type)) throw new HttpError(400, 'Tipe konten tidak dikenal');
  const id = url.searchParams.get('id') ?? '';

  if (request.method === 'GET') {
    const rows = await query(`SELECT * FROM ${type} ORDER BY sort_order, created_at`);
    let items = rows.map((r) => rowToItem(type, r));
    // Only look up the session when asked, so public requests stay cheap.
    if (type === 'news' && !(url.searchParams.has('all') && (await currentUser(request)))) {
      items = items.filter((n) => n.published);
    }
    return json(items);
  }

  await requireAuth(request);
  const body = await readJson(request);
  const now = nowIso();
  // Manual bed edits are timestamped too, so the site can tell fresh data from stale.
  if (type === 'beds') Object.assign(body, { updatedAt: now, source: 'cms' });

  if (request.method === 'POST' && url.searchParams.get('action') === 'reorder') {
    const ids = Array.isArray(body.ids) ? body.ids.map(String) : [];
    await transaction(ids.map((itemId, i) => ({ text: `UPDATE ${type} SET sort_order = $1 WHERE id = $2`, params: [i, itemId] })));
    return json({ ok: true });
  }

  if (request.method === 'POST') {
    const item = normalize(type, { ...body, id: `${type}-${randomBytes(4).toString('hex')}` });
    const [{ next }] = await query(`SELECT COALESCE(MAX(sort_order), -1) + 1 AS next FROM ${type}`);
    await transaction([insertStatement(type, item, Number(next), now)]);
    const [row] = await query(`SELECT * FROM ${type} WHERE id = $1`, [item.id]);
    return json(rowToItem(type, row), 201);
  }

  if (request.method === 'PUT' && id) {
    const [exists] = await query(`SELECT 1 AS ok FROM ${type} WHERE id = $1`, [id]);
    if (!exists) throw new HttpError(404, 'Data tidak ditemukan');
    await transaction([updateStatement(type, normalize(type, { ...body, id }), now)]);
    const [row] = await query(`SELECT * FROM ${type} WHERE id = $1`, [id]);
    return json(rowToItem(type, row));
  }

  if (request.method === 'DELETE' && id) {
    await query(`DELETE FROM ${type} WHERE id = $1`, [id]);
    return json({ ok: true });
  }

  throw new HttpError(400, 'Permintaan tidak valid');
});
